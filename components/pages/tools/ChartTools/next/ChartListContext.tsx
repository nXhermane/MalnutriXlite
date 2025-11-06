/**
 * @fileoverview Contexte de gestion d'état pour la liste des courbes de croissance
 *
 * Ce fichier définit le contexte React `ChartListContext` qui gère l'état global
 * de la page des courbes de croissance dans l'application MalNutrix. Il implémente
 * un pattern de gestion d'état basé sur useReducer pour une gestion optimisée des performances
 * et de la maintenabilité, adapté au contexte des courbes de référence.
 *
 * Fonctionnalités principales :
 * - Gestion de la liste des courbes avec filtrage et recherche avancés
 * - Recherche textuelle avec Fuse.js pour une expérience utilisateur fluide
 * - Filtrage par indicateur (type de courbe : poids, taille, IMC, etc.)
 * - Filtrage par sexe (garçons, filles, unisexe)
 * - Gestion optimisée des performances avec react-tracked
 * - Hooks spécialisés pour une séparation claire des responsabilités
 *
 * Architecture :
 * - Pattern Context + useReducer pour la gestion d'état
 * - Sélecteurs optimisés avec useMemo pour éviter les recalculs inutiles
 * - Actions typées pour une meilleure maintenabilité
 * - Hooks spécialisés pour une API claire et modulaire
 *
 * @author Équipe MalNutrix
 * @version 1.0.0-alpha.3
 * @since 2025
 */

import React, { useReducer, useMemo } from 'react';
import { GrowthReferenceChartDto } from '@/core/evaluation';
import Fuse from 'fuse.js';
import { createContainer } from 'react-tracked';
import { GROWTH_INDICATORS } from '@/src/constants/ui';

// Enums pour le tri et filtrage
/**
 * Énumération définissant les options de filtrage par sexe pour les courbes.
 * Permet de filtrer les courbes selon leur genre ou d'afficher toutes les courbes.
 */
export enum ChartGenderFilter {
  /** Afficher toutes les courbes sans distinction de sexe */
  ALL = 'all',
  /** Afficher uniquement les courbes pour garçons */
  MALE = 'M',
  /** Afficher uniquement les courbes pour filles */
  FEMALE = 'F',
  /** Afficher uniquement les courbes unisexes */
  UNISEX = 'U',
}

/**
 * Énumération définissant les indicateurs disponibles pour le filtrage des courbes.
 * Basé sur les codes des courbes de référence (poids, taille, IMC, etc.).
 */
export type  ChartIndicatorFilter =  'all' | keyof typeof GROWTH_INDICATORS
// Interfaces TypeScript
/**
 * Interface définissant l'état complet de la liste des courbes.
 * Cet état contient toutes les données nécessaires à l'affichage et à la gestion
 * de la liste des courbes avec ses différents filtres et options.
 */
export interface ChartListState {
  /** Liste complète des courbes chargées depuis la source de données */
  charts: GrowthReferenceChartDto[];
  /** Indicateur de chargement des données */
  loading: boolean;
  /** Message d'erreur en cas de problème de chargement ou d'opération */
  error: string | null;
  /** Texte de recherche saisi par l'utilisateur pour filtrer les courbes */
  searchText: string;
  /** Filtre d'indicateur appliqué à la liste des courbes */
  indicatorFilter: ChartIndicatorFilter;
  /** Filtre de sexe appliqué à la liste des courbes */
  genderFilter: ChartGenderFilter;
  /** Indicateur de visibilité de la barre de recherche */
  showSearchBar: boolean;
  /** Date de dernière mise à jour des données courbes */
  lastUpdated: Date | null;
}

/**
 * Interface définissant le type complet du contexte ChartList.
 * Étend l'état de base avec toutes les actions disponibles et les sélecteurs optimisés.
 */
export interface ChartListContextType extends ChartListState {
  // Actions
  /** Définit la liste complète des courbes */
  setCharts: (charts: GrowthReferenceChartDto[]) => void;
  /** Définit l'état de chargement */
  setLoading: (loading: boolean) => void;
  /** Définit un message d'erreur */
  setError: (error: string | null) => void;
  /** Définit le texte de recherche */
  setSearchText: (text: string) => void;
  /** Définit le filtre d'indicateur */
  setIndicatorFilter: (indicatorFilter: ChartIndicatorFilter) => void;
  /** Définit le filtre de sexe */
  setGenderFilter: (genderFilter: ChartGenderFilter) => void;
  /** Bascule la visibilité de la barre de recherche */
  toggleSearchBar: () => void;
  /** Efface l'erreur actuelle */
  clearError: () => void;
  /** Déclenche le rafraîchissement des courbes */
  refreshCharts: () => void;

  // Sélecteurs optimisés
  /** Liste des courbes filtrées selon tous les critères actifs */
  filteredCharts: GrowthReferenceChartDto[];
  /** Indique si la liste des courbes contient au moins un élément */
  hasCharts: boolean;
  /** Nombre total de courbes dans la liste */
  chartsCount: number;
  /** Nombre de courbes après application des filtres */
  filteredCount: number;
}

/**
 * Énumération définissant tous les types d'actions disponibles dans le reducer
 * de la liste des courbes. Chaque action correspond à une modification spécifique
 * de l'état de l'application.
 */
export enum ChartListActionType {
  /** Définit la liste complète des courbes */
  SET_CHARTS = 'SET_CHARTS',
  /** Modifie l'état de chargement */
  SET_LOADING = 'SET_LOADING',
  /** Définit un message d'erreur */
  SET_ERROR = 'SET_ERROR',
  /** Modifie le texte de recherche */
  SET_SEARCH_TEXT = 'SET_SEARCH_TEXT',
  /** Applique un filtre d'indicateur */
  SET_INDICATOR_FILTER = 'SET_INDICATOR_FILTER',
  /** Applique un filtre de sexe */
  SET_GENDER_FILTER = 'SET_GENDER_FILTER',
  /** Bascule la visibilité de la barre de recherche */
  TOGGLE_SEARCH_BAR = 'TOGGLE_SEARCH_BAR',
  /** Efface l'erreur actuelle */
  CLEAR_ERROR = 'CLEAR_ERROR',
  /** Déclenche le rafraîchissement des courbes */
  REFRESH_CHARTS = 'REFRESH_CHARTS',
}

/**
 * Interface définissant la structure d'une action dans le système de gestion d'état.
 * Toutes les actions suivent ce pattern pour garantir la cohérence du reducer.
 */
export interface ChartListAction {
  /** Type de l'action à exécuter */
  type: ChartListActionType;
  /** Données optionnelles associées à l'action */
  payload?: any;
}

/**
 * État initial de la liste des courbes.
 * Définit les valeurs par défaut pour tous les champs de l'état,
 * garantissant un état cohérent au premier rendu du composant.
 */
const initialState: ChartListState = {
  charts: [],
  loading: false,
  error: null,
  searchText: '',
  indicatorFilter: 'all',
  genderFilter: ChartGenderFilter.ALL,
  showSearchBar: false,
  lastUpdated: null,
};

/**
 * Reducer principal pour la gestion d'état de la liste des courbes.
 * Implémente la logique de mise à jour de l'état en réponse aux différentes actions.
 * Suit le pattern Redux pour garantir l'immutabilité et la prédictibilité des changements d'état.
 *
 * @param state - État actuel de la liste des courbes
 * @param action - Action à traiter avec son type et payload
 * @returns Nouveau état mis à jour de manière immuable
 */
function chartListReducer(
  state: ChartListState,
  action: ChartListAction
): ChartListState {
  switch (action.type) {
    case ChartListActionType.SET_CHARTS:
      return {
        ...state,
        charts: action.payload,
        lastUpdated: new Date(),
        error: null,
      };

    case ChartListActionType.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    case ChartListActionType.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    case ChartListActionType.SET_SEARCH_TEXT:
      return {
        ...state,
        searchText: action.payload,
      };

    case ChartListActionType.SET_INDICATOR_FILTER:
      return {
        ...state,
        indicatorFilter: action.payload,
      };

    case ChartListActionType.SET_GENDER_FILTER:
      return {
        ...state,
        genderFilter: action.payload,
      };

    case ChartListActionType.TOGGLE_SEARCH_BAR:
      return {
        ...state,
        showSearchBar: !state.showSearchBar,
      };

    case ChartListActionType.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    case ChartListActionType.REFRESH_CHARTS:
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
 * Collection d'action creators pour le système de gestion d'état des courbes.
 * Chaque fonction retourne une action typée qui peut être dispatchée au reducer.
 * Ces fonctions simplifient la création d'actions et garantissent la cohérence des types.
 */
export const chartListActions = {
  /** Crée une action pour définir la liste des courbes */
  setCharts: (charts: GrowthReferenceChartDto[]) => ({
    type: ChartListActionType.SET_CHARTS,
    payload: charts,
  }),

  /** Crée une action pour définir l'état de chargement */
  setLoading: (loading: boolean) => ({
    type: ChartListActionType.SET_LOADING,
    payload: loading,
  }),

  /** Crée une action pour définir un message d'erreur */
  setError: (error: string | null) => ({
    type: ChartListActionType.SET_ERROR,
    payload: error,
  }),

  /** Crée une action pour définir le texte de recherche */
  setSearchText: (text: string) => ({
    type: ChartListActionType.SET_SEARCH_TEXT,
    payload: text,
  }),

  /** Crée une action pour définir le filtre d'indicateur */
  setIndicatorFilter: (indicatorFilter: ChartIndicatorFilter) => ({
    type: ChartListActionType.SET_INDICATOR_FILTER,
    payload: indicatorFilter,
  }),

  /** Crée une action pour définir le filtre de sexe */
  setGenderFilter: (genderFilter: ChartGenderFilter) => ({
    type: ChartListActionType.SET_GENDER_FILTER,
    payload: genderFilter,
  }),

  /** Crée une action pour basculer la visibilité de la barre de recherche */
  toggleSearchBar: () => ({
    type: ChartListActionType.TOGGLE_SEARCH_BAR,
  }),

  /** Crée une action pour effacer l'erreur actuelle */
  clearError: () => ({
    type: ChartListActionType.CLEAR_ERROR,
  }),

  /** Crée une action pour déclencher le rafraîchissement des courbes */
  refreshCharts: () => ({
    type: ChartListActionType.REFRESH_CHARTS,
  }),
};

/**
 * Fonctions utilitaires pour le filtrage et la recherche des courbes.
 * Ces fonctions encapsulent la logique métier de filtrage et sont optimisées
 * pour les performances avec les sélecteurs React.
 */

/**
 * Configuration Fuse.js pour la recherche textuelle avancée des courbes.
 * Définit les champs de recherche, leurs poids relatifs et les paramètres de recherche.
 * Optimisé pour rechercher dans les noms et codes des courbes.
 */
const fuseOptions = {
  keys: [
    { name: 'name', weight: 0.7 },
    { name: 'code', weight: 0.3 },
  ],
  threshold: 0.3,
  includeScore: true,
};

/**
 * Vérifie si une courbe correspond au filtre d'indicateur sélectionné.
 *
 * @param chart - La courbe à tester
 * @param indicatorFilter - Le filtre d'indicateur appliqué
 * @returns true si la courbe correspond au filtre ou si ALL est sélectionné
 */
const matchesIndicatorFilter = (
  chart: GrowthReferenceChartDto,
  indicatorFilter: ChartIndicatorFilter
): boolean => {
  if (indicatorFilter === 'all') return true;

  return !!GROWTH_INDICATORS[indicatorFilter].charts[chart.code as any]
};

/**
 * Vérifie si une courbe correspond au filtre de sexe sélectionné.
 *
 * @param chart - La courbe à tester
 * @param genderFilter - Le filtre de sexe appliqué
 * @returns true si la courbe correspond au filtre ou si ALL est sélectionné
 */
const matchesGenderFilter = (
  chart: GrowthReferenceChartDto,
  genderFilter: ChartGenderFilter
): boolean => {
  if (genderFilter === ChartGenderFilter.ALL) return true;
  return chart.sex === genderFilter;
};

// Contexte

// Provider
/**
 * Props du composant ChartListProvider.
 * Définit les propriétés acceptées par le provider de contexte.
 */
export interface ChartListProviderProps {
  /** Les composants enfants qui auront accès au contexte */
  children: React.ReactNode;
}

const { Provider: TrackedProvider, useTracked } = createContainer(() => {
  const [state, dispatch] = useReducer(chartListReducer, initialState);
  const fuseInstance = useMemo(() => {
    return new Fuse(state.charts, fuseOptions);
  }, [state.charts]);
  return [{ state, fuseInstance }, dispatch] as const;
});

/**
 * Provider React pour le contexte ChartList.
 * Encapsule la logique de gestion d'état et fournit le contexte
 * à tous les composants enfants via l'arborescence des composants.
 *
 * Ce provider utilise useReducer pour une gestion d'état optimisée
 * et fournit des sélecteurs calculés avec useMemo pour éviter
 * les recalculs inutiles.
 *
 * @param props - Les propriétés du provider incluant les enfants
 * @returns Le provider de contexte enveloppant les enfants
 */
export const ChartListProvider: React.FC<ChartListProviderProps> = ({
  children,
}) => {
  return <TrackedProvider>{children}</TrackedProvider>;
};

// Hook personnalisé avec memoization
/**
 * Hook personnalisé pour accéder au contexte ChartList.
 * Fournit un accès typé et sécurisé à l'état et aux actions du contexte.
 * Lève une erreur si utilisé en dehors d'un ChartListProvider.
 *
 * @returns L'objet contexte complet avec état, actions et sélecteurs
 * @throws Error si le hook est utilisé en dehors du provider
 */
export const useChartList = () => {
  const [{ state }, dispatch] = useTracked();

  return {
    // State - ✅ Seulement les props UTILISÉES déclenchent un re-render
    ...state,

    // Actions
    setCharts: (charts: GrowthReferenceChartDto[]) =>
      dispatch(chartListActions.setCharts(charts)),
    setLoading: (loading: boolean) =>
      dispatch(chartListActions.setLoading(loading)),
    setError: (error: string | null) =>
      dispatch(chartListActions.setError(error)),
    setSearchText: (text: string) =>
      dispatch(chartListActions.setSearchText(text)),
    setIndicatorFilter: (indicatorFilter: ChartIndicatorFilter) =>
      dispatch(chartListActions.setIndicatorFilter(indicatorFilter)),
    setGenderFilter: (genderFilter: ChartGenderFilter) =>
      dispatch(chartListActions.setGenderFilter(genderFilter)),
    toggleSearchBar: () => dispatch(chartListActions.toggleSearchBar()),
    clearError: () => dispatch(chartListActions.clearError()),
    refreshCharts: () => dispatch(chartListActions.refreshCharts()),
  };
};

// Hooks spécialisés avec memoization
/**
 * Hook spécialisé pour accéder uniquement à l'état du contexte ChartList.
 * Optimisé avec useMemo pour éviter les re-renders inutiles des composants
 * qui n'ont besoin que des données d'état.
 *
 * @returns Objet contenant uniquement les propriétés d'état du contexte
 */
export const useChartListState = () => {
  const [{ state }] = useTracked();
  return state;
};

/**
 * Hook spécialisé pour accéder uniquement aux actions du contexte ChartList.
 * Optimisé avec useCallback pour chaque fonction et useMemo pour l'objet retourné
 * afin d'éviter les re-renders inutiles des composants qui n'ont besoin que des fonctions d'action.
 *
 * @returns Objet contenant uniquement les fonctions d'action du contexte
 */
export const useChartListActions = () => {
  const [, dispatch] = useTracked();

  const setCharts = React.useCallback(
    (charts: GrowthReferenceChartDto[]) =>
      dispatch(chartListActions.setCharts(charts)),
    [dispatch]
  );

  const setLoading = React.useCallback(
    (loading: boolean) => dispatch(chartListActions.setLoading(loading)),
    [dispatch]
  );

  const setError = React.useCallback(
    (error: string | null) => dispatch(chartListActions.setError(error)),
    [dispatch]
  );

  const setSearchText = React.useCallback(
    (text: string) => dispatch(chartListActions.setSearchText(text)),
    [dispatch]
  );

  const setIndicatorFilter = React.useCallback(
    (indicatorFilter: ChartIndicatorFilter) =>
      dispatch(chartListActions.setIndicatorFilter(indicatorFilter)),
    [dispatch]
  );

  const setGenderFilter = React.useCallback(
    (genderFilter: ChartGenderFilter) =>
      dispatch(chartListActions.setGenderFilter(genderFilter)),
    [dispatch]
  );

  const toggleSearchBar = React.useCallback(
    () => dispatch(chartListActions.toggleSearchBar()),
    [dispatch]
  );

  const clearError = React.useCallback(
    () => dispatch(chartListActions.clearError()),
    [dispatch]
  );

  const refreshCharts = React.useCallback(
    () => dispatch(chartListActions.refreshCharts()),
    [dispatch]
  );

  return React.useMemo(
    () => ({
      setCharts,
      setLoading,
      setError,
      setSearchText,
      setIndicatorFilter,
      setGenderFilter,
      toggleSearchBar,
      clearError,
      refreshCharts,
    }),
    [
      setCharts,
      setLoading,
      setError,
      setSearchText,
      setIndicatorFilter,
      setGenderFilter,
      toggleSearchBar,
      clearError,
      refreshCharts,
    ]
  );
};

/**
 * Hook spécialisé pour accéder uniquement aux sélecteurs du contexte ChartList.
 * Optimisé avec useMemo pour éviter les re-renders inutiles des composants
 * qui n'ont besoin que des données calculées (sélecteurs).
 *
 * @returns Objet contenant uniquement les sélecteurs calculés du contexte
 */
export const useChartListSelectors = () => {
  const [{ state, fuseInstance }] = useTracked();

  const filteredCharts = React.useMemo(() => {
    let filtered: GrowthReferenceChartDto[];

    // Recherche textuelle
    if (state.searchText.trim() !== '') {
      filtered = fuseInstance.search(state.searchText).map(r => r.item);
    } else {
      filtered = state.charts;
    }

    // Appliquer les filtres
    filtered = filtered.filter(chart => {
      // Filtre par indicateur
      const matchesIndicator = matchesIndicatorFilter(
        chart,
        state.indicatorFilter
      );
      if (!matchesIndicator) return false;

      // Filtre par sexe
      const matchesGender = matchesGenderFilter(chart, state.genderFilter);
      if (!matchesGender) return false;

      return true;
    });

    return filtered;
  }, [
    fuseInstance,
    state.searchText,
    state.indicatorFilter,
    state.genderFilter,
    state.charts,
  ]);

  return React.useMemo(
    () => ({
      filteredCharts,
      hasCharts: state.charts.length > 0,
      chartsCount: state.charts.length,
      filteredCount: filteredCharts.length,
    }),
    [filteredCharts, state.charts.length]
  );
};
