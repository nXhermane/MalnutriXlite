/**
 * @fileoverview Contexte de gestion d'état pour le suivi de croissance
 *
 * Ce fichier définit le contexte React `GrowthFollowUPContext` qui gère l'état global
 * du suivi de croissance dans l'application MalNutrix. Il implémente
 * un pattern de gestion d'état basé sur useReducer pour une gestion optimisée des performances
 * et de la maintenabilité, adapté au contexte du suivi longitudinal.
 *
 * Fonctionnalités principales :
 * - Gestion des séries de suivi de croissance avec ajout/modification/suppression d'entrées
 * - Calcul automatique des indicateurs de croissance lors de l'ajout de mesures
 * - Validation des données anthropométriques avant enregistrement
 * - Gestion optimisée des performances avec react-tracked
 * - Hooks spécialisés pour une séparation claire des responsabilités
 *
 * Architecture :
 * - Pattern Context + useReducer pour la gestion d'état
 * - Sélecteurs optimisés avec useMemo pour éviter les recalculs inutiles
 * - Actions typées pour une meilleure maintenabilité
 * - Intégration des services de domaine pour le calcul d'indicateurs
 * - Hooks spécialisés pour une API claire et modulaire
 *
 * @author Équipe MalNutrix
 * @version 1.0.0-alpha.3
 * @since 2025
 */

import {
  AnthroSystemCodes,
  GrowthRefChartAndTableCodes,
} from '@/core/constants';
import {
  GrowthIndicatorValueDto,
  IGrowthIndicatorValueAppService,
} from '@/core/evaluation';
import { Sex } from '@/core/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useReducer, useState } from 'react';
import { createContainer } from 'react-tracked';

// Interfaces de données de base
export interface GrowthFollowUpDataType {
  id: string; // Identifiant unique de la série
  name: string; // le nom de la série
  [AnthroSystemCodes.SEX]: Sex; // le sexe
  entries: GrowthFollowUpEntry[];
  createdAt: string; // date de creation de la serie
  updatedAt: string; // date de dernière modification
}

export interface GrowthFollowUpEntry {
  id: string; // Identifiant unique de l'entrée
  createdAt: string; // date de creation de l'entrée
  [AnthroSystemCodes.AGE_IN_DAY]: number; // l'âge en jour pour faciliter la conversion
  measures: { code: string; value: number; unit: string }[]; // la liste de mesures anthropométriques enregistrées pour cette date
  indicators: GrowthIndicatorValueDto[]; // les résultats après évaluation des mesures enregistrées pour cette date
  isValid: boolean; // indique si les données sont valides
}

/**
 * Interface définissant l'état complet du suivi de croissance.
 * Cet état contient toutes les données nécessaires à l'affichage et à la gestion
 * des séries de suivi avec leurs différentes opérations.
 */
export interface GrowthFollowUpState {
  /** Liste des séries de suivi */
  data: GrowthFollowUpDataType[];
  /** Indicateur de chargement des données */
  loading: boolean;
  /** Message d'erreur en cas de problème */
  error: string | null;
  selectedSeriesIds: string[];
  /** Indicateur de calcul en cours pour les indicateurs */
  calculatingIndicators: boolean;
  /** Date de dernière mise à jour des données */
  lastUpdated: Date | null;
}

/**
 * Interface définissant le type complet du contexte GrowthFollowUP.
 * Étend l'état de base avec toutes les actions disponibles et les sélecteurs optimisés.
 */
export interface GrowthFollowUpContextType extends GrowthFollowUpState {
  // Actions
  /** Définit la liste des séries de suivi */
  setData: (data: GrowthFollowUpDataType[]) => void;
  /** Définit l'état de chargement */
  setLoading: (loading: boolean) => void;
  /** Définit un message d'erreur */
  setError: (error: string | null) => void;
  toggleSerieSelection: (seriesId: string) => void;
  /** Ajoute une nouvelle série */
  addSeries: (
    series: Omit<GrowthFollowUpDataType, 'id' | 'createdAt' | 'updatedAt'>
  ) => void;
  /** Met à jour une série existante */
  updateSeries: (
    seriesId: string,
    updates: Partial<GrowthFollowUpDataType>
  ) => void;
  /** Supprime une série */
  deleteSeries: (seriesId: string) => void;
  /** Ajoute une entrée à une série (avec calcul automatique des indicateurs) */
  addEntry: (
    seriesId: string,
    entry: Omit<GrowthFollowUpEntry, 'id' | 'indicators' | 'isValid'>
  ) => Promise<void>;
  /** Met à jour une entrée existante */
  updateEntry: (
    seriesId: string,
    entryId: string,
    updates: Partial<GrowthFollowUpEntry>
  ) => void;
  /** Supprime une entrée */
  deleteEntry: (seriesId: string, entryId: string) => void;
  /** Recalcule les indicateurs pour une entrée */
  recalculateIndicators: (seriesId: string, entryId: string) => Promise<void>;
  /** Efface l'erreur actuelle */
  clearError: () => void;
  /** Rafraîchit les données */
  refreshData: () => void;

  // Sélecteurs optimisés
  /** Nombre total de séries */
  seriesCount: number;
  /** Indique s'il y a des données de suivi */
  hasData: boolean;
}

/**
 * Énumération définissant tous les types d'actions disponibles dans le reducer
 * du suivi de croissance. Chaque action correspond à une modification spécifique
 * de l'état de l'application.
 */
export enum GrowthFollowUpActionType {
  /** Définit la liste des séries de suivi */
  SET_DATA = 'SET_DATA',
  /** Modifie l'état de chargement */
  SET_LOADING = 'SET_LOADING',
  /** Définit un message d'erreur */
  SET_ERROR = 'SET_ERROR',
  /** Sélectionne une série */
  TOGGLE_SERIE_SELECTION = 'TOGGLE_SERIE_SELECTION',
  /** Ajoute une nouvelle série */
  ADD_SERIES = 'ADD_SERIES',
  /** Met à jour une série existante */
  UPDATE_SERIES = 'UPDATE_SERIES',
  /** Supprime une série */
  DELETE_SERIES = 'DELETE_SERIES',
  /** Ajoute une entrée à une série */
  ADD_ENTRY = 'ADD_ENTRY',
  /** Met à jour une entrée existante */
  UPDATE_ENTRY = 'UPDATE_ENTRY',
  /** Supprime une entrée */
  DELETE_ENTRY = 'DELETE_ENTRY',
  /** Définit l'état de calcul des indicateurs */
  SET_CALCULATING_INDICATORS = 'SET_CALCULATING_INDICATORS',
  /** Met à jour les indicateurs d'une entrée */
  UPDATE_ENTRY_INDICATORS = 'UPDATE_ENTRY_INDICATORS',
  /** Efface l'erreur actuelle */
  CLEAR_ERROR = 'CLEAR_ERROR',
  /** Déclenche le rafraîchissement des données */
  REFRESH_DATA = 'REFRESH_DATA',
}

/**
 * Interface définissant la structure d'une action dans le système de gestion d'état.
 * Toutes les actions suivent ce pattern pour garantir la cohérence du reducer.
 */
export interface GrowthFollowUpAction {
  /** Type de l'action à exécuter */
  type: GrowthFollowUpActionType;
  /** Données optionnelles associées à l'action */
  payload?: any;
}

/**
 * État initial du suivi de croissance.
 * Définit les valeurs par défaut pour tous les champs de l'état,
 * garantissant un état cohérent au premier rendu du composant.
 */
const initialState: GrowthFollowUpState = {
  data: [],
  loading: false,
  error: null,
  selectedSeriesIds: [],
  calculatingIndicators: false,
  lastUpdated: null,
};

/**
 * Reducer principal pour la gestion d'état du suivi de croissance.
 * Implémente la logique de mise à jour de l'état en réponse aux différentes actions.
 * Suit le pattern Redux pour garantir l'immutabilité et la prédictibilité des changements d'état.
 *
 * @param state - État actuel du suivi de croissance
 * @param action - Action à traiter avec son type et payload
 * @returns Nouveau état mis à jour de manière immuable
 */
function growthFollowUpReducer(
  state: GrowthFollowUpState,
  action: GrowthFollowUpAction
): GrowthFollowUpState {
  switch (action.type) {
    case GrowthFollowUpActionType.SET_DATA:
      return {
        ...state,
        data: action.payload,
        lastUpdated: new Date(),
        error: null,
      };

    case GrowthFollowUpActionType.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    case GrowthFollowUpActionType.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false,
        calculatingIndicators: false,
      };

    case GrowthFollowUpActionType.TOGGLE_SERIE_SELECTION:
      return {
        ...state,
        selectedSeriesIds: state.selectedSeriesIds.includes(action.payload.id)
          ? state.selectedSeriesIds.filter(id => id !== action.payload.id)
          : [...state.selectedSeriesIds, action.payload.id],
      };

    case GrowthFollowUpActionType.ADD_SERIES: {
      const newSeries: GrowthFollowUpDataType = {
        ...action.payload,
        id: `series_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return {
        ...state,
        data: [...state.data, newSeries],
        lastUpdated: new Date(),
      };
    }

    case GrowthFollowUpActionType.UPDATE_SERIES: {
      const { seriesId, updates } = action.payload;
      return {
        ...state,
        data: state.data.map(series =>
          series.id === seriesId
            ? { ...series, ...updates, updatedAt: new Date().toISOString() }
            : series
        ),
        lastUpdated: new Date(),
      };
    }

    case GrowthFollowUpActionType.DELETE_SERIES:
      return {
        ...state,
        data: state.data.filter(series => series.id !== action.payload.id),
        selectedSeriesIds: state.selectedSeriesIds.filter(
          id => id !== action.payload.id
        ),
        lastUpdated: new Date(),
      };

    case GrowthFollowUpActionType.ADD_ENTRY: {
      const { seriesId, entry } = action.payload;
      const seriesIndex = state.data.findIndex(s => s.id === seriesId);

      if (seriesIndex === -1) {
        return state; // Series not found
      }

      const seriesToUpdate = state.data[seriesIndex];
      const lastEntry =
        seriesToUpdate.entries.length > 0
          ? seriesToUpdate.entries[seriesToUpdate.entries.length - 1]
          : null;

      if (
        lastEntry &&
        entry[AnthroSystemCodes.AGE_IN_DAY] <
          lastEntry[AnthroSystemCodes.AGE_IN_DAY]
      ) {
        console.warn(
          "L'âge de la nouvelle entrée ne peut pas être inférieur à l'âge de la dernière entrée."
        );
        state.error =
          "L'âge de la nouvelle entrée ne peut pas être inférieur à l'âge de la dernière entrée.";
        return state;
      }

      const newEntry: GrowthFollowUpEntry = {
        ...entry,
        id: `entry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString(),
        isValid: true,
      };

      const newData = [...state.data];
      newData[seriesIndex] = {
        ...seriesToUpdate,
        entries: [...seriesToUpdate.entries, newEntry],
        updatedAt: new Date().toISOString(),
      };

      return {
        ...state,
        data: newData,
        lastUpdated: new Date(),
      };
    }

    case GrowthFollowUpActionType.UPDATE_ENTRY: {
      const { seriesId, entryId, updates } = action.payload;
      return {
        ...state,
        data: state.data.map(series =>
          series.id === seriesId
            ? {
                ...series,
                entries: series.entries.map(entry =>
                  entry.id === entryId ? { ...entry, ...updates } : entry
                ),
                updatedAt: new Date().toISOString(),
              }
            : series
        ),
        lastUpdated: new Date(),
      };
    }

    case GrowthFollowUpActionType.DELETE_ENTRY: {
      const { seriesId, entryId } = action.payload;
      return {
        ...state,
        data: state.data.map(series =>
          series.id === seriesId
            ? {
                ...series,
                entries: series.entries.filter(entry => entry.id !== entryId),
                updatedAt: new Date().toISOString(),
              }
            : series
        ),
        lastUpdated: new Date(),
      };
    }

    case GrowthFollowUpActionType.SET_CALCULATING_INDICATORS:
      return {
        ...state,
        calculatingIndicators: action.payload,
      };

    case GrowthFollowUpActionType.UPDATE_ENTRY_INDICATORS: {
      const { seriesId, entryId, indicators } = action.payload;
      return {
        ...state,
        data: state.data.map(series =>
          series.id === seriesId
            ? {
                ...series,
                entries: series.entries.map(entry =>
                  entry.id === entryId
                    ? {
                        ...entry,
                        indicators,
                        isValid: indicators.every(
                          (ind: GrowthIndicatorValueDto) => ind.isValid
                        ),
                      }
                    : entry
                ),
                updatedAt: new Date().toISOString(),
              }
            : series
        ),
        calculatingIndicators: false,
        lastUpdated: new Date(),
      };
    }

    case GrowthFollowUpActionType.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    case GrowthFollowUpActionType.REFRESH_DATA:
      return {
        ...state,
        loading: true,
        error: null,
      };

    default:
      return state;
  }
}

/**
 * Collection d'action creators pour le système de gestion d'état du suivi de croissance.
 * Chaque fonction retourne une action typée qui peut être dispatchée au reducer.
 * Ces fonctions simplifient la création d'actions et garantissent la cohérence des types.
 */
export const growthFollowUpActions = {
  /** Crée une action pour définir la liste des séries de suivi */
  setData: (data: GrowthFollowUpDataType[]) => ({
    type: GrowthFollowUpActionType.SET_DATA,
    payload: data,
  }),

  /** Crée une action pour définir l'état de chargement */
  setLoading: (loading: boolean) => ({
    type: GrowthFollowUpActionType.SET_LOADING,
    payload: loading,
  }),

  /** Crée une action pour définir un message d'erreur */
  setError: (error: string | null) => ({
    type: GrowthFollowUpActionType.SET_ERROR,
    payload: error,
  }),

  /** Crée une action pour sélectionner une série */
  toggleSerieSelection: (seriesId: string | null) => ({
    type: GrowthFollowUpActionType.TOGGLE_SERIE_SELECTION,
    payload: { id: seriesId },
  }),

  /** Crée une action pour ajouter une nouvelle série */
  addSeries: (
    series: Omit<GrowthFollowUpDataType, 'id' | 'createdAt' | 'updatedAt'>
  ) => ({
    type: GrowthFollowUpActionType.ADD_SERIES,
    payload: series,
  }),

  /** Crée une action pour mettre à jour une série existante */
  updateSeries: (
    seriesId: string,
    updates: Partial<GrowthFollowUpDataType>
  ) => ({
    type: GrowthFollowUpActionType.UPDATE_SERIES,
    payload: { seriesId, updates },
  }),

  /** Crée une action pour supprimer une série */
  deleteSeries: (seriesId: string) => ({
    type: GrowthFollowUpActionType.DELETE_SERIES,
    payload: { id: seriesId },
  }),

  /** Crée une action pour ajouter une entrée à une série */
  addEntry: (
    seriesId: string,
    entry: Omit<GrowthFollowUpEntry, 'id' | 'createdAt' | 'isValid'>
  ) => ({
    type: GrowthFollowUpActionType.ADD_ENTRY,
    payload: { seriesId, entry },
  }),

  /** Crée une action pour mettre à jour une entrée existante */
  updateEntry: (
    seriesId: string,
    entryId: string,
    updates: Partial<GrowthFollowUpEntry>
  ) => ({
    type: GrowthFollowUpActionType.UPDATE_ENTRY,
    payload: { seriesId, entryId, updates },
  }),

  /** Crée une action pour supprimer une entrée */
  deleteEntry: (seriesId: string, entryId: string) => ({
    type: GrowthFollowUpActionType.DELETE_ENTRY,
    payload: { seriesId, entryId },
  }),

  /** Crée une action pour définir l'état de calcul des indicateurs */
  setCalculatingIndicators: (calculating: boolean) => ({
    type: GrowthFollowUpActionType.SET_CALCULATING_INDICATORS,
    payload: calculating,
  }),

  /** Crée une action pour mettre à jour les indicateurs d'une entrée */
  updateEntryIndicators: (
    seriesId: string,
    entryId: string,
    indicators: GrowthIndicatorValueDto[]
  ) => ({
    type: GrowthFollowUpActionType.UPDATE_ENTRY_INDICATORS,
    payload: { seriesId, entryId, indicators },
  }),

  /** Crée une action pour effacer l'erreur actuelle */
  clearError: () => ({
    type: GrowthFollowUpActionType.CLEAR_ERROR,
  }),

  /** Crée une action pour déclencher le rafraîchissement des données */
  refreshData: () => ({
    type: GrowthFollowUpActionType.REFRESH_DATA,
  }),
};

// Contexte

// Provider
/**
 * Props du composant GrowthFollowUpProvider.
 * Définit les propriétés acceptées par le provider de contexte.
 */
export interface GrowthFollowUpProviderProps {
  /** Les composants enfants qui auront accès au contexte */
  children: React.ReactNode;
}

const { Provider: TrackedProvider, useTracked } = createContainer(() => {
  const [state, dispatch] = useReducer(growthFollowUpReducer, initialState);

  useEffect(() => {
    const loadPersistedData = async () => {
      dispatch(growthFollowUpActions.setLoading(true));
      try {
        const storedData = await AsyncStorage.getItem('growthFollowUpData');
        if (storedData) {
          const parsedData: GrowthFollowUpDataType[] = JSON.parse(storedData);
          dispatch(growthFollowUpActions.setData(parsedData));
        }
      } catch (error) {
        dispatch(
          growthFollowUpActions.setError('Failed to load persisted data')
        );
      } finally {
        dispatch(growthFollowUpActions.setLoading(false));
      }
    };

    loadPersistedData();
  }, []);

  useEffect(() => {
    const saveData = async () => {
      try {
        await AsyncStorage.setItem(
          'growthFollowUpData',
          JSON.stringify(state.data)
        );
      } catch (error) {
        console.error('Failed to save growth follow up data:', error);
      }
    };

    saveData();
  }, [state.data]);

  return [{ state }, dispatch] as const;
});

/**
 * Provider React pour le contexte GrowthFollowUP.
 * Encapsule la logique de gestion d'état et fournit le contexte
 * à tous les composants enfants via l'arborescence des composants.
 *
 * Ce provider utilise useReducer pour une gestion d'état optimisée
 * et fournit des sélecteurs calculés avec useMemo pour éviter
 * les recalculs inutiles.
 *
 * @param props - Les propriétés du provider incluant les enfants et le service
 * @returns Le provider de contexte enveloppant les enfants
 */
export const GrowthFollowUpProvider: React.FC<GrowthFollowUpProviderProps> = ({
  children,
}) => {
  return <TrackedProvider>{children}</TrackedProvider>;
};

// Hook personnalisé avec memoization
/**
 * Hook personnalisé pour accéder au contexte GrowthFollowUP.
 * Fournit un accès typé et sécurisé à l'état et aux actions du contexte.
 * Lève une erreur si utilisé en dehors d'un GrowthFollowUpProvider.
 *
 * @returns L'objet contexte complet avec état, actions et sélecteurs
 * @throws Error si le hook est utilisé en dehors du provider
 */
export const useGrowthFollowUp = () => {
  const [{ state }, dispatch] = useTracked();

  return {
    // State - ✅ Seulement les props UTILISÉES déclenchent un re-render
    ...state,

    // Actions
    setData: (data: GrowthFollowUpDataType[]) =>
      dispatch(growthFollowUpActions.setData(data)),
    setLoading: (loading: boolean) =>
      dispatch(growthFollowUpActions.setLoading(loading)),
    setError: (error: string | null) =>
      dispatch(growthFollowUpActions.setError(error)),
    toggleSerieSelection: (seriesId: string | null) =>
      dispatch(growthFollowUpActions.toggleSerieSelection(seriesId)),
    addSeries: (
      series: Omit<GrowthFollowUpDataType, 'id' | 'createdAt' | 'updatedAt'>
    ) => dispatch(growthFollowUpActions.addSeries(series)),
    updateSeries: (
      seriesId: string,
      updates: Partial<GrowthFollowUpDataType>
    ) => dispatch(growthFollowUpActions.updateSeries(seriesId, updates)),
    deleteSeries: (seriesId: string) =>
      dispatch(growthFollowUpActions.deleteSeries(seriesId)),
    addEntry: async (
      seriesId: string,
      entry: Omit<GrowthFollowUpEntry, 'id' | 'createdAt' | 'isValid'>
    ) => {
      dispatch(growthFollowUpActions.addEntry(seriesId, entry));
      // TODO: Intégrer le calcul automatique des indicateurs
      // await calculateIndicatorsForEntry(seriesId, entry.id);
    },
    updateEntry: (
      seriesId: string,
      entryId: string,
      updates: Partial<GrowthFollowUpEntry>
    ) =>
      dispatch(growthFollowUpActions.updateEntry(seriesId, entryId, updates)),
    deleteEntry: (seriesId: string, entryId: string) =>
      dispatch(growthFollowUpActions.deleteEntry(seriesId, entryId)),
    updateEntryIndicators: (
      seriesId: string,
      entryId: string,
      indicators: GrowthIndicatorValueDto[]
    ) =>
      dispatch(
        growthFollowUpActions.updateEntryIndicators(
          seriesId,
          entryId,
          indicators
        )
      ),
    recalculateIndicators: async (seriesId: string, entryId: string) => {
      // TODO: Implémenter le recalcul des indicateurs
      console.log('Recalculating indicators for entry:', entryId);
    },
    clearError: () => dispatch(growthFollowUpActions.clearError()),
    refreshData: () => dispatch(growthFollowUpActions.refreshData()),
  };
};

// Hooks spécialisés avec memoization
/**
 * Hook spécialisé pour accéder uniquement à l'état du contexte GrowthFollowUP.
 * Optimisé avec useMemo pour éviter les re-renders inutiles des composants
 * qui n'ont besoin que des données d'état.
 *
 * @returns Objet contenant uniquement les propriétés d'état du contexte
 */
export const useGrowthFollowUpState = () => {
  const [{ state }] = useTracked();
  return state;
};

/**
 * Hook spécialisé pour accéder uniquement aux actions du contexte GrowthFollowUP.
 * Optimisé avec useCallback pour chaque fonction et useMemo pour l'objet retourné
 * afin d'éviter les re-renders inutiles des composants qui n'ont besoin que des fonctions d'action.
 *
 * @returns Objet contenant uniquement les fonctions d'action du contexte
 */
export const useGrowthFollowUpActions = () => {
  const [
    {
      state: { data },
    },
    dispatch,
  ] = useTracked();

  const setData = React.useCallback(
    (data: GrowthFollowUpDataType[]) =>
      dispatch(growthFollowUpActions.setData(data)),
    [dispatch]
  );

  const setLoading = React.useCallback(
    (loading: boolean) => dispatch(growthFollowUpActions.setLoading(loading)),
    [dispatch]
  );

  const setError = React.useCallback(
    (error: string | null) => dispatch(growthFollowUpActions.setError(error)),
    [dispatch]
  );
  const clearError = React.useCallback(
    () => dispatch(growthFollowUpActions.clearError()),
    [dispatch]
  );

  const toggleSerieSelection = React.useCallback(
    (seriesId: string | null) =>
      dispatch(growthFollowUpActions.toggleSerieSelection(seriesId)),
    [dispatch]
  );

  const addSeries = React.useCallback(
    (series: Omit<GrowthFollowUpDataType, 'id' | 'createdAt' | 'updatedAt'>) =>
      dispatch(growthFollowUpActions.addSeries(series)),
    [dispatch]
  );

  const updateSeries = React.useCallback(
    (seriesId: string, updates: Partial<GrowthFollowUpDataType>) =>
      dispatch(growthFollowUpActions.updateSeries(seriesId, updates)),
    [dispatch]
  );

  const deleteSeries = React.useCallback(
    (seriesId: string) =>
      dispatch(growthFollowUpActions.deleteSeries(seriesId)),
    [dispatch]
  );

  const addEntry = React.useCallback(
    async (
      seriesId: string,
      entry: Omit<GrowthFollowUpEntry, 'id' | 'createdAt' | 'isValid'>
    ) => {
      dispatch(growthFollowUpActions.addEntry(seriesId, entry));
    },
    [dispatch]
  );

  const updateEntry = React.useCallback(
    (
      seriesId: string,
      entryId: string,
      updates: Partial<GrowthFollowUpEntry>
    ) =>
      dispatch(growthFollowUpActions.updateEntry(seriesId, entryId, updates)),
    [dispatch]
  );

  const deleteEntry = React.useCallback(
    (seriesId: string, entryId: string) =>
      dispatch(growthFollowUpActions.deleteEntry(seriesId, entryId)),
    [dispatch]
  );
  const updateEntryIndicators = React.useCallback(
    (
      seriesId: string,
      entryId: string,
      indicators: GrowthIndicatorValueDto[]
    ) =>
      dispatch(
        growthFollowUpActions.updateEntryIndicators(
          seriesId,
          entryId,
          indicators
        )
      ),
    [dispatch]
  );

  const recalculateIndicators = React.useCallback(
    async (seriesId: string, entryId: string) => {
      console.log('Recalculating indicators for entry:', entryId);
    },
    [dispatch]
  );

  const refreshData = React.useCallback(
    () => dispatch(growthFollowUpActions.refreshData()),
    [dispatch]
  );

  const getAllIndicatorByChartCodeAndSerieId = React.useCallback(
    (chartCode: GrowthRefChartAndTableCodes, serieId?: string) => {
      const serieIndicators: {
        name: string;
        id: string;
        indicators: GrowthIndicatorValueDto[];
      }[] = [];
      for (const serie of data) {
        if (serie.id === serieId || serieId === undefined) {
          const filteredIndicators = serie.entries
            .flatMap(entry => entry.indicators)
            .filter(indicator => {
              return indicator.reference.source === chartCode;
            });
          if (filteredIndicators.length > 0) {
            serieIndicators.push({
              id: serie.id,
              name: serie.name,
              indicators: filteredIndicators,
            });
          }
        }
      }
      return serieIndicators;
    },
    [data]
  );

  return React.useMemo(
    () => ({
      setData,
      setLoading,
      setError,
      toggleSerieSelection,
      addSeries,
      updateSeries,
      deleteSeries,
      addEntry,
      updateEntry,
      deleteEntry,
      recalculateIndicators,
      clearError,
      refreshData,
      updateEntryIndicators,
      getAllIndicatorByChartCodeAndSerieId,
    }),
    [
      setData,
      setLoading,
      setError,
      toggleSerieSelection,
      addSeries,
      updateSeries,
      deleteSeries,
      addEntry,
      updateEntry,
      deleteEntry,
      recalculateIndicators,
      clearError,
      refreshData,
      updateEntryIndicators,
      getAllIndicatorByChartCodeAndSerieId,
    ]
  );
};

/**
 * Hook spécialisé pour accéder uniquement aux sélecteurs du contexte GrowthFollowUP.
 * Optimisé avec useMemo pour éviter les re-renders inutiles des composants
 * qui n'ont besoin que des données calculées (sélecteurs).
 *
 * @returns Objet contenant uniquement les sélecteurs calculés du contexte
 */
export const useGrowthFollowUpSelectors = () => {
  const [{ state }] = useTracked();

  return React.useMemo(
    () => ({
      seriesCount: state.data.length,
      totalEntriesCount: state.data.reduce(
        (total, series) => total + series.entries.length,
        0
      ),
      hasData: state.data.length > 0,
    }),
    [state.data]
  );
};
