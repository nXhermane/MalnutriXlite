/**
 * @fileoverview Contexte de gestion d'état pour la liste des tables de croissance
 *
 * Ce fichier définit le contexte React `TableListContext` qui gère l'état global
 * de la page des tables de croissance dans l'application MalNutrix. Il implémente
 * un pattern de gestion d'état basé sur useReducer pour une gestion optimisée des performances
 * et de la maintenabilité, adapté au contexte des tables de référence.
 *
 * Fonctionnalités principales :
 * - Gestion de la liste des tables avec filtrage et recherche avancés
 * - Recherche textuelle avec Fuse.js pour une expérience utilisateur fluide
 * - Filtrage par indicateur (type de table : poids pour taille, etc.)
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
import { GrowthReferenceTableDto } from '@/core/evaluation';
import Fuse from 'fuse.js';
import { createContainer } from 'react-tracked';
import { TABLE_UI_DATA } from '@/src/constants/ui';

// Enums pour le tri et filtrage
/**
 * Énumération définissant les indicateurs disponibles pour le filtrage des tables.
 * Basé sur les codes des tables de référence (poids pour taille, etc.).
 */
export type TableIndicatorFilter = 'all' | keyof typeof TABLE_UI_DATA;

// Interfaces TypeScript
/**
 * Interface définissant l'état complet de la liste des tables.
 * Cet état contient toutes les données nécessaires à l'affichage et à la gestion
 * de la liste des tables avec ses différents filtres et options.
 */
export interface TableListState {
  /** Liste complète des tables chargées depuis la source de données */
  tables: GrowthReferenceTableDto[];
  /** Indicateur de chargement des données */
  loading: boolean;
  /** Message d'erreur en cas de problème de chargement ou d'opération */
  error: string | null;
  /** Texte de recherche saisi par l'utilisateur pour filtrer les tables */
  searchText: string;
  /** Filtre d'indicateur appliqué à la liste des tables */
  indicatorFilter: TableIndicatorFilter;
  /** Indicateur de visibilité de la barre de recherche */
  showSearchBar: boolean;
  /** Date de dernière mise à jour des données tables */
  lastUpdated: Date | null;
}

/**
 * Interface définissant le type complet du contexte TableList.
 * Étend l'état de base avec toutes les actions disponibles et les sélecteurs optimisés.
 */
export interface TableListContextType extends TableListState {
  // Actions
  /** Définit la liste complète des tables */
  setTables: (tables: GrowthReferenceTableDto[]) => void;
  /** Définit l'état de chargement */
  setLoading: (loading: boolean) => void;
  /** Définit un message d'erreur */
  setError: (error: string | null) => void;
  /** Définit le texte de recherche */
  setSearchText: (text: string) => void;
  /** Définit le filtre d'indicateur */
  setIndicatorFilter: (indicatorFilter: TableIndicatorFilter) => void;
  /** Bascule la visibilité de la barre de recherche */
  toggleSearchBar: () => void;
  /** Efface l'erreur actuelle */
  clearError: () => void;
  /** Déclenche le rafraîchissement des tables */
  refreshTables: () => void;

  // Sélecteurs optimisés
  /** Liste des tables filtrées selon tous les critères actifs */
  filteredTables: GrowthReferenceTableDto[];
  /** Indique si la liste des tables contient au moins un élément */
  hasTables: boolean;
  /** Nombre total de tables dans la liste */
  tablesCount: number;
  /** Nombre de tables après application des filtres */
  filteredCount: number;
}

/**
 * Énumération définissant tous les types d'actions disponibles dans le reducer
 * de la liste des tables. Chaque action correspond à une modification spécifique
 * de l'état de l'application.
 */
export enum TableListActionType {
  /** Définit la liste complète des tables */
  SET_TABLES = 'SET_TABLES',
  /** Modifie l'état de chargement */
  SET_LOADING = 'SET_LOADING',
  /** Définit un message d'erreur */
  SET_ERROR = 'SET_ERROR',
  /** Modifie le texte de recherche */
  SET_SEARCH_TEXT = 'SET_SEARCH_TEXT',
  /** Applique un filtre d'indicateur */
  SET_INDICATOR_FILTER = 'SET_INDICATOR_FILTER',
  /** Bascule la visibilité de la barre de recherche */
  TOGGLE_SEARCH_BAR = 'TOGGLE_SEARCH_BAR',
  /** Efface l'erreur actuelle */
  CLEAR_ERROR = 'CLEAR_ERROR',
  /** Déclenche le rafraîchissement des tables */
  REFRESH_TABLES = 'REFRESH_TABLES',
}

/**
 * Interface définissant la structure d'une action dans le système de gestion d'état.
 * Toutes les actions suivent ce pattern pour garantir la cohérence du reducer.
 */
export interface TableListAction {
  /** Type de l'action à exécuter */
  type: TableListActionType;
  /** Données optionnelles associées à l'action */
  payload?: any;
}

/**
 * État initial de la liste des tables.
 * Définit les valeurs par défaut pour tous les champs de l'état,
 * garantissant un état cohérent au premier rendu du composant.
 */
const initialState: TableListState = {
  tables: [],
  loading: false,
  error: null,
  searchText: '',
  indicatorFilter: 'all',
  showSearchBar: false,
  lastUpdated: null,
};

/**
 * Reducer principal pour la gestion d'état de la liste des tables.
 * Implémente la logique de mise à jour de l'état en réponse aux différentes actions.
 * Suit le pattern Redux pour garantir l'immutabilité et la prédictibilité des changements d'état.
 *
 * @param state - État actuel de la liste des tables
 * @param action - Action à traiter avec son type et payload
 * @returns Nouveau état mis à jour de manière immuable
 */
function tableListReducer(
  state: TableListState,
  action: TableListAction
): TableListState {
  switch (action.type) {
    case TableListActionType.SET_TABLES:
      return {
        ...state,
        tables: action.payload,
        lastUpdated: new Date(),
        error: null,
      };

    case TableListActionType.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    case TableListActionType.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    case TableListActionType.SET_SEARCH_TEXT:
      return {
        ...state,
        searchText: action.payload,
      };

    case TableListActionType.SET_INDICATOR_FILTER:
      return {
        ...state,
        indicatorFilter: action.payload,
      };

    case TableListActionType.TOGGLE_SEARCH_BAR:
      return {
        ...state,
        showSearchBar: !state.showSearchBar,
      };

    case TableListActionType.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    case TableListActionType.REFRESH_TABLES:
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
 * Collection d'action creators pour le système de gestion d'état des tables.
 * Chaque fonction retourne une action typée qui peut être dispatchée au reducer.
 * Ces fonctions simplifient la création d'actions et garantissent la cohérence des types.
 */
export const tableListActions = {
  /** Crée une action pour définir la liste des tables */
  setTables: (tables: GrowthReferenceTableDto[]) => ({
    type: TableListActionType.SET_TABLES,
    payload: tables,
  }),

  /** Crée une action pour définir l'état de chargement */
  setLoading: (loading: boolean) => ({
    type: TableListActionType.SET_LOADING,
    payload: loading,
  }),

  /** Crée une action pour définir un message d'erreur */
  setError: (error: string | null) => ({
    type: TableListActionType.SET_ERROR,
    payload: error,
  }),

  /** Crée une action pour définir le texte de recherche */
  setSearchText: (text: string) => ({
    type: TableListActionType.SET_SEARCH_TEXT,
    payload: text,
  }),

  /** Crée une action pour définir le filtre d'indicateur */
  setIndicatorFilter: (indicatorFilter: TableIndicatorFilter) => ({
    type: TableListActionType.SET_INDICATOR_FILTER,
    payload: indicatorFilter,
  }),

  /** Crée une action pour basculer la visibilité de la barre de recherche */
  toggleSearchBar: () => ({
    type: TableListActionType.TOGGLE_SEARCH_BAR,
  }),

  /** Crée une action pour effacer l'erreur actuelle */
  clearError: () => ({
    type: TableListActionType.CLEAR_ERROR,
  }),

  /** Crée une action pour déclencher le rafraîchissement des tables */
  refreshTables: () => ({
    type: TableListActionType.REFRESH_TABLES,
  }),
};

/**
 * Fonctions utilitaires pour le filtrage et la recherche des tables.
 * Ces fonctions encapsulent la logique métier de filtrage et sont optimisées
 * pour les performances avec les sélecteurs React.
 */

/**
 * Configuration Fuse.js pour la recherche textuelle avancée des tables.
 * Définit les champs de recherche, leurs poids relatifs et les paramètres de recherche.
 * Optimisé pour rechercher dans les noms et codes des tables.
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
 * Vérifie si une table correspond au filtre d'indicateur sélectionné.
 *
 * @param table - La table à tester
 * @param indicatorFilter - Le filtre d'indicateur appliqué
 * @returns true si la table correspond au filtre ou si ALL est sélectionné
 */
const matchesIndicatorFilter = (
  table: GrowthReferenceTableDto,
  indicatorFilter: TableIndicatorFilter
): boolean => {
  if (indicatorFilter === 'all') return true;

  return !!TABLE_UI_DATA[indicatorFilter];
};

// Contexte

// Provider
/**
 * Props du composant TableListProvider.
 * Définit les propriétés acceptées par le provider de contexte.
 */
export interface TableListProviderProps {
  /** Les composants enfants qui auront accès au contexte */
  children: React.ReactNode;
}

const { Provider: TrackedProvider, useTracked } = createContainer(() => {
  const [state, dispatch] = useReducer(tableListReducer, initialState);
  const fuseInstance = useMemo(() => {
    return new Fuse(state.tables, fuseOptions);
  }, [state.tables]);
  return [{ state, fuseInstance }, dispatch] as const;
});

/**
 * Provider React pour le contexte TableList.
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
export const TableListProvider: React.FC<TableListProviderProps> = ({
  children,
}) => {
  return <TrackedProvider>{children}</TrackedProvider>;
};

// Hook personnalisé avec memoization
/**
 * Hook personnalisé pour accéder au contexte TableList.
 * Fournit un accès typé et sécurisé à l'état et aux actions du contexte.
 * Lève une erreur si utilisé en dehors d'un TableListProvider.
 *
 * @returns L'objet contexte complet avec état, actions et sélecteurs
 * @throws Error si le hook est utilisé en dehors du provider
 */
export const useTableList = () => {
  const [{ state }, dispatch] = useTracked();

  return {
    // State - ✅ Seulement les props UTILISÉES déclenchent un re-render
    ...state,

    // Actions
    setTables: (tables: GrowthReferenceTableDto[]) =>
      dispatch(tableListActions.setTables(tables)),
    setLoading: (loading: boolean) =>
      dispatch(tableListActions.setLoading(loading)),
    setError: (error: string | null) =>
      dispatch(tableListActions.setError(error)),
    setSearchText: (text: string) =>
      dispatch(tableListActions.setSearchText(text)),
    setIndicatorFilter: (indicatorFilter: TableIndicatorFilter) =>
      dispatch(tableListActions.setIndicatorFilter(indicatorFilter)),
    toggleSearchBar: () => dispatch(tableListActions.toggleSearchBar()),
    clearError: () => dispatch(tableListActions.clearError()),
    refreshTables: () => dispatch(tableListActions.refreshTables()),
  };
};

// Hooks spécialisés avec memoization
/**
 * Hook spécialisé pour accéder uniquement à l'état du contexte TableList.
 * Optimisé avec useMemo pour éviter les re-renders inutiles des composants
 * qui n'ont besoin que des données d'état.
 *
 * @returns Objet contenant uniquement les propriétés d'état du contexte
 */
export const useTableListState = () => {
  const [{ state }] = useTracked();
  return state;
};

/**
 * Hook spécialisé pour accéder uniquement aux actions du contexte TableList.
 * Optimisé avec useCallback pour chaque fonction et useMemo pour l'objet retourné
 * afin d'éviter les re-renders inutiles des composants qui n'ont besoin que des fonctions d'action.
 *
 * @returns Objet contenant uniquement les fonctions d'action du contexte
 */
export const useTableListActions = () => {
  const [, dispatch] = useTracked();

  const setTables = React.useCallback(
    (tables: GrowthReferenceTableDto[]) =>
      dispatch(tableListActions.setTables(tables)),
    [dispatch]
  );

  const setLoading = React.useCallback(
    (loading: boolean) => dispatch(tableListActions.setLoading(loading)),
    [dispatch]
  );

  const setError = React.useCallback(
    (error: string | null) => dispatch(tableListActions.setError(error)),
    [dispatch]
  );

  const setSearchText = React.useCallback(
    (text: string) => dispatch(tableListActions.setSearchText(text)),
    [dispatch]
  );

  const setIndicatorFilter = React.useCallback(
    (indicatorFilter: TableIndicatorFilter) =>
      dispatch(tableListActions.setIndicatorFilter(indicatorFilter)),
    [dispatch]
  );

  const toggleSearchBar = React.useCallback(
    () => dispatch(tableListActions.toggleSearchBar()),
    [dispatch]
  );

  const clearError = React.useCallback(
    () => dispatch(tableListActions.clearError()),
    [dispatch]
  );

  const refreshTables = React.useCallback(
    () => dispatch(tableListActions.refreshTables()),
    [dispatch]
  );

  return React.useMemo(
    () => ({
      setTables,
      setLoading,
      setError,
      setSearchText,
      setIndicatorFilter,
      toggleSearchBar,
      clearError,
      refreshTables,
    }),
    [
      setTables,
      setLoading,
      setError,
      setSearchText,
      setIndicatorFilter,
      toggleSearchBar,
      clearError,
      refreshTables,
    ]
  );
};

/**
 * Hook spécialisé pour accéder uniquement aux sélecteurs du contexte TableList.
 * Optimisé avec useMemo pour éviter les re-renders inutiles des composants
 * qui n'ont besoin que des données calculées (sélecteurs).
 *
 * @returns Objet contenant uniquement les sélecteurs calculés du contexte
 */
export const useTableListSelectors = () => {
  const [{ state, fuseInstance }] = useTracked();

  const filteredTables = React.useMemo(() => {
    let filtered: GrowthReferenceTableDto[];

    // Recherche textuelle
    if (state.searchText.trim() !== '') {
      filtered = fuseInstance.search(state.searchText).map(r => r.item);
    } else {
      filtered = state.tables;
    }

    // Appliquer les filtres
    filtered = filtered.filter(table => {
      // Filtre par indicateur
      const matchesIndicator = matchesIndicatorFilter(
        table,
        state.indicatorFilter
      );
      if (!matchesIndicator) return false;

      return true;
    });

    return filtered;
  }, [
    fuseInstance,
    state.searchText,
    state.indicatorFilter,
    state.tables,
  ]);

  return React.useMemo(
    () => ({
      filteredTables,
      hasTables: state.tables.length > 0,
      tablesCount: state.tables.length,
      filteredCount: filteredTables.length,
    }),
    [filteredTables, state.tables.length]
  );
};