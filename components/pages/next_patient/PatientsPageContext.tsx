/**
 * @fileoverview Contexte de gestion d'état pour la page des patients
 *
 * Ce fichier définit le contexte React `PatientsPageContext` qui gère l'état global
 * de la page des patients dans l'application MalNutrix. Il implémente un pattern
 * de gestion d'état basé sur useReducer pour une gestion optimisée des performances
 * et de la maintenabilité.
 *
 * Fonctionnalités principales :
 * - Gestion de la liste des patients avec filtrage et tri avancés
 * - Recherche textuelle avec Fuse.js pour une expérience utilisateur fluide
 * - Filtrage par sexe, tranche d'âge et période d'enregistrement
 * - Tri multi-critères (date de création, anniversaire, nom)
 * - Gestion optimisée des sélections multiples
 * - Hooks spécialisés pour une séparation claire des responsabilités
 *
 * Architecture :
 * - Pattern Context + useReducer pour la gestion d'état
 * - Sélecteurs optimisés avec useMemo pour éviter les recalculs inutiles
 * - Actions typées pour une meilleure maintenabilité
 * - Hooks spécialisés pour une API claire et modulaire
 *
 * @author Équipe MalNutrix
 * @version 1.0.0-alpha.1
 * @since 2025
 */

import React, {
  createContext,
  useContext,
  useReducer,
  useMemo,
  useCallback,
} from 'react';
import { PatientDto } from '@/core/patient/application/dtos/PatientDto';
import { PatientFilterByDateRangeTag } from '@/src/constants/ui/PatientFilterData';
import { Sex } from '@/core/shared/domain/shared/valueObjects/Gender';
import Fuse from 'fuse.js';

// Enums pour le tri et filtrage
/**
 * Énumération définissant les critères de tri disponibles pour la liste des patients.
 * Ces valeurs correspondent aux propriétés des objets PatientDto utilisées pour le tri.
 */
export enum SortBy {
  /** Tri par date de création du patient (plus récent en premier par défaut) */
  CREATED_AT = 'createdAt',
  /** Tri par date d'anniversaire du patient */
  BIRTHDAY = 'birthday',
  /** Tri alphabétique par nom du patient */
  NAME = 'name',
}

/**
 * Énumération définissant l'ordre de tri (ascendant ou descendant).
 * Utilisé conjointement avec SortBy pour définir le sens du tri.
 */
export enum SortOrder {
  /** Tri ascendant (A-Z, ancien-récent, etc.) */
  ASC = 'asc',
  /** Tri descendant (Z-A, récent-ancien, etc.) */
  DESC = 'desc',
}

/**
 * Énumération définissant les options de filtrage par sexe.
 * Permet de filtrer les patients selon leur genre ou d'afficher tous les patients.
 */
export enum GenderFilter {
  /** Afficher tous les patients sans distinction de sexe */
  ALL = 'all',
  /** Afficher uniquement les patients masculins */
  MALE = Sex.MALE,
  /** Afficher uniquement les patients féminins */
  FEMALE = Sex.FEMALE,
}

/**
 * Énumération définissant les tranches d'âge pour le filtrage des patients.
 * Les âges sont calculés en mois à partir de la date d'anniversaire.
 */
export enum AgeRangeFilter {
  /** Afficher tous les patients sans restriction d'âge */
  ALL = 'all',
  /** Patients âgés de 0 à 12 mois */
  ZERO_TO_TWELVE_MONTHS = '0-12',
  /** Patients âgés de 12 à 24 mois */
  TWELVE_TO_TWENTY_FOUR_MONTHS = '12-24',
  /** Patients âgés de 24 mois et plus */
  OVER_TWENTY_FOUR_MONTHS = '24+',
}

// Interfaces TypeScript
/**
 * Interface définissant l'état complet de la page des patients.
 * Cet état contient toutes les données nécessaires à l'affichage et à la gestion
 * de la liste des patients avec ses différents filtres et options de tri.
 */
export interface PatientsPageState {
  /** Liste complète des patients chargés depuis la source de données */
  patients: PatientDto[];
  /** Indicateur de chargement des données */
  loading: boolean;
  /** Message d'erreur en cas de problème de chargement ou d'opération */
  error: string | null;
  /** Texte de recherche saisi par l'utilisateur pour filtrer les patients */
  searchText: string;
  /** Filtre de plage de dates pour l'enregistrement des patients */
  filterTag: PatientFilterByDateRangeTag;
  /** Liste des IDs des patients sélectionnés pour les opérations groupées */
  selectedPatientIds: string[];
  /** Date de dernière mise à jour des données patients */
  lastUpdated: Date | null;
  /** Indicateur de visibilité des contrôles de filtrage et tri */
  showControls: boolean;
  /** Indicateur de visibilité du bottom sheet pour ajouter le patient */
  showAddPatientBottomSheet: boolean;
  /** Critère de tri actuellement sélectionné */
  sortBy: SortBy;
  /** Ordre de tri (ascendant ou descendant) */
  sortOrder: SortOrder;
  /** Filtre de sexe appliqué à la liste des patients */
  genderFilter: GenderFilter;
  /** Filtre de tranche d'âge appliqué à la liste des patients */
  ageRangeFilter: AgeRangeFilter;
}

/**
 * Interface définissant le type complet du contexte PatientsPage.
 * Étend l'état de base avec toutes les actions disponibles et les sélecteurs optimisés.
 */
export interface PatientsPageContextType extends PatientsPageState {
  // Actions
  /** Définit la liste complète des patients */
  setPatients: (patients: PatientDto[]) => void;
  /** Définit l'état de chargement */
  setLoading: (loading: boolean) => void;
  /** Définit un message d'erreur */
  setError: (error: string | null) => void;
  /** Définit le texte de recherche */
  setSearchText: (text: string) => void;
  /** Définit le filtre de plage de dates */
  setFilterTag: (tag: PatientFilterByDateRangeTag) => void;
  /** Définit la liste des patients sélectionnés */
  setSelectedPatientIds: (ids: string[]) => void;
  /** Bascule la sélection d'un patient spécifique */
  togglePatientSelection: (id: string) => void;
  /** Efface toutes les sélections de patients */
  clearSelection: () => void;
  /** Bascule la visibilité des contrôles */
  toggleControlsVisibility: () => void;
  /** Basucle de la visibilité du bottom sheets */
  toggleAddPatientBottomSheet: (val?: boolean) => void;
  /** Efface l'erreur actuelle */
  clearError: () => void;
  /** Déclenche le rafraîchissement des données patients */
  refreshPatients: () => void;
  /** Définit le critère de tri */
  setSortBy: (sortBy: SortBy) => void;
  /** Définit l'ordre de tri */
  setSortOrder: (sortOrder: SortOrder) => void;
  /** Définit le filtre de sexe */
  setGenderFilter: (genderFilter: GenderFilter) => void;
  /** Définit le filtre de tranche d'âge */
  setAgeRangeFilter: (ageRangeFilter: AgeRangeFilter) => void;

  // Sélecteurs optimisés
  /** Liste des patients filtrés selon tous les critères actifs */
  filteredPatients: PatientDto[];
  /** Liste des patients actuellement sélectionnés */
  selectedPatients: PatientDto[];
  /** Indique si la liste des patients contient au moins un élément */
  hasPatients: boolean;
  /** Nombre total de patients dans la liste */
  patientsCount: number;
  /** Nombre de patients après application des filtres */
  filteredCount: number;
  /** Nombre de patients actuellement sélectionnés */
  selectedCount: number;
}

/**
 * Énumération définissant tous les types d'actions disponibles dans le reducer
 * de la page des patients. Chaque action correspond à une modification spécifique
 * de l'état de l'application.
 */
export enum PatientsPageActionType {
  /** Définit la liste complète des patients */
  SET_PATIENTS = 'SET_PATIENTS',
  /** Modifie l'état de chargement */
  SET_LOADING = 'SET_LOADING',
  /** Définit un message d'erreur */
  SET_ERROR = 'SET_ERROR',
  /** Modifie le texte de recherche */
  SET_SEARCH_TEXT = 'SET_SEARCH_TEXT',
  /** Change le filtre de plage de dates */
  SET_FILTER_TAG = 'SET_FILTER_TAG',
  /** Définit la liste des patients sélectionnés */
  SET_SELECTED_PATIENT_IDS = 'SET_SELECTED_PATIENT_IDS',
  /** Bascule la sélection d'un patient spécifique */
  TOGGLE_PATIENT_SELECTION = 'TOGGLE_PATIENT_SELECTION',
  /** Efface toutes les sélections */
  CLEAR_SELECTION = 'CLEAR_SELECTION',
  /** Bascule la visibilité des contrôles */
  TOGGLE_CONTROLS_VISIBILITY = 'TOGGLE_CONTROLS_VISIBILITY',
  /** Bascule la visibilité du bottom sheet d'ajout de patient */
  TOGGLE_ADD_PATIENT_MODAL_VISIBILITY = 'TOGGLE_ADD_PATIENT_MODAL_VISIBILITY',
  /** Efface l'erreur actuelle */
  CLEAR_ERROR = 'CLEAR_ERROR',
  /** Déclenche le rafraîchissement des patients */
  REFRESH_PATIENTS = 'REFRESH_PATIENTS',
  /** Modifie le critère de tri */
  SET_SORT_BY = 'SET_SORT_BY',
  /** Change l'ordre de tri */
  SET_SORT_ORDER = 'SET_SORT_ORDER',
  /** Applique un filtre de sexe */
  SET_GENDER_FILTER = 'SET_GENDER_FILTER',
  /** Définit un filtre de tranche d'âge */
  SET_AGE_RANGE_FILTER = 'SET_AGE_RANGE_FILTER',
}

/**
 * Interface définissant la structure d'une action dans le système de gestion d'état.
 * Toutes les actions suivent ce pattern pour garantir la cohérence du reducer.
 */
export interface PatientsPageAction {
  /** Type de l'action à exécuter */
  type: PatientsPageActionType;
  /** Données optionnelles associées à l'action */
  payload?: any;
}

/**
 * État initial de la page des patients.
 * Définit les valeurs par défaut pour tous les champs de l'état,
 * garantissant un état cohérent au premier rendu du composant.
 */
const initialState: PatientsPageState = {
  patients: [],
  loading: false,
  error: null,
  searchText: '',
  filterTag: PatientFilterByDateRangeTag.ALL,
  selectedPatientIds: [],
  lastUpdated: null,
  showControls: false,
  showAddPatientBottomSheet: false,
  sortBy: SortBy.CREATED_AT,
  sortOrder: SortOrder.DESC,
  genderFilter: GenderFilter.ALL,
  ageRangeFilter: AgeRangeFilter.ALL,
};

/**
 * Reducer principal pour la gestion d'état de la page des patients.
 * Implémente la logique de mise à jour de l'état en réponse aux différentes actions.
 * Suit le pattern Redux pour garantir l'immutabilité et la prédictibilité des changements d'état.
 *
 * @param state - État actuel de la page des patients
 * @param action - Action à traiter avec son type et payload
 * @returns Nouveau état mis à jour de manière immuable
 */
function patientsPageReducer(
  state: PatientsPageState,
  action: PatientsPageAction
): PatientsPageState {
  switch (action.type) {
    case PatientsPageActionType.SET_PATIENTS:
      return {
        ...state,
        patients: action.payload,
        lastUpdated: new Date(),
        error: null,
      };

    case PatientsPageActionType.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    case PatientsPageActionType.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    case PatientsPageActionType.SET_SEARCH_TEXT:
      return {
        ...state,
        searchText: action.payload,
      };

    case PatientsPageActionType.SET_FILTER_TAG:
      return {
        ...state,
        filterTag: action.payload,
      };

    case PatientsPageActionType.SET_SELECTED_PATIENT_IDS:
      return {
        ...state,
        selectedPatientIds: action.payload,
      };

    case PatientsPageActionType.TOGGLE_PATIENT_SELECTION:
      const patientId = action.payload;
      const isSelected = state.selectedPatientIds.includes(patientId);
      return {
        ...state,
        selectedPatientIds: isSelected
          ? state.selectedPatientIds.filter(id => id !== patientId)
          : [...state.selectedPatientIds, patientId],
      };

    case PatientsPageActionType.CLEAR_SELECTION:
      return {
        ...state,
        selectedPatientIds: [],
      };

    case PatientsPageActionType.TOGGLE_CONTROLS_VISIBILITY:
      return {
        ...state,
        showControls: !state.showControls,
      };
    case PatientsPageActionType.TOGGLE_ADD_PATIENT_MODAL_VISIBILITY:
      return {
        ...state,
        showAddPatientBottomSheet:
          action.payload != undefined
            ? action.payload
            : !state.showAddPatientBottomSheet,
      };

    case PatientsPageActionType.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    case PatientsPageActionType.REFRESH_PATIENTS:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case PatientsPageActionType.SET_SORT_BY:
      return {
        ...state,
        sortBy: action.payload,
      };

    case PatientsPageActionType.SET_SORT_ORDER:
      return {
        ...state,
        sortOrder: action.payload,
      };

    case PatientsPageActionType.SET_GENDER_FILTER:
      return {
        ...state,
        genderFilter: action.payload,
      };

    case PatientsPageActionType.SET_AGE_RANGE_FILTER:
      return {
        ...state,
        ageRangeFilter: action.payload,
      };

    default:
      return state;
  }
}

/**
 * Collection d'action creators pour le système de gestion d'état des patients.
 * Chaque fonction retourne une action typée qui peut être dispatchée au reducer.
 * Ces fonctions simplifient la création d'actions et garantissent la cohérence des types.
 */
export const patientsPageActions = {
  /** Crée une action pour définir la liste des patients */
  setPatients: (patients: PatientDto[]) => ({
    type: PatientsPageActionType.SET_PATIENTS,
    payload: patients,
  }),

  /** Crée une action pour définir l'état de chargement */
  setLoading: (loading: boolean) => ({
    type: PatientsPageActionType.SET_LOADING,
    payload: loading,
  }),

  /** Crée une action pour définir un message d'erreur */
  setError: (error: string | null) => ({
    type: PatientsPageActionType.SET_ERROR,
    payload: error,
  }),

  /** Crée une action pour définir le texte de recherche */
  setSearchText: (text: string) => ({
    type: PatientsPageActionType.SET_SEARCH_TEXT,
    payload: text,
  }),

  /** Crée une action pour définir le filtre de plage de dates */
  setFilterTag: (tag: PatientFilterByDateRangeTag) => ({
    type: PatientsPageActionType.SET_FILTER_TAG,
    payload: tag,
  }),

  /** Crée une action pour définir la liste des patients sélectionnés */
  setSelectedPatientIds: (ids: string[]) => ({
    type: PatientsPageActionType.SET_SELECTED_PATIENT_IDS,
    payload: ids,
  }),

  /** Crée une action pour basculer la sélection d'un patient */
  togglePatientSelection: (id: string) => ({
    type: PatientsPageActionType.TOGGLE_PATIENT_SELECTION,
    payload: id,
  }),

  /** Crée une action pour effacer toutes les sélections */
  clearSelection: () => ({
    type: PatientsPageActionType.CLEAR_SELECTION,
  }),

  /** Crée une action pour basculer la visibilité des contrôles */
  toggleControlsVisibility: () => ({
    type: PatientsPageActionType.TOGGLE_CONTROLS_VISIBILITY,
  }),
  /** Crée une action pour basculer la visibilité du bottom sheet d'ajout de patient */
  toggleAddPatientBottomSheet: (val?: boolean) => ({
    type: PatientsPageActionType.TOGGLE_ADD_PATIENT_MODAL_VISIBILITY,
    payload: val,
  }),

  /** Crée une action pour effacer l'erreur actuelle */
  clearError: () => ({
    type: PatientsPageActionType.CLEAR_ERROR,
  }),

  /** Crée une action pour déclencher le rafraîchissement des patients */
  refreshPatients: () => ({
    type: PatientsPageActionType.REFRESH_PATIENTS,
  }),

  /** Crée une action pour définir le critère de tri */
  setSortBy: (sortBy: SortBy) => ({
    type: PatientsPageActionType.SET_SORT_BY,
    payload: sortBy,
  }),

  /** Crée une action pour définir l'ordre de tri */
  setSortOrder: (sortOrder: SortOrder) => ({
    type: PatientsPageActionType.SET_SORT_ORDER,
    payload: sortOrder,
  }),

  /** Crée une action pour définir le filtre de sexe */
  setGenderFilter: (genderFilter: GenderFilter) => ({
    type: PatientsPageActionType.SET_GENDER_FILTER,
    payload: genderFilter,
  }),

  /** Crée une action pour définir le filtre de tranche d'âge */
  setAgeRangeFilter: (ageRangeFilter: AgeRangeFilter) => ({
    type: PatientsPageActionType.SET_AGE_RANGE_FILTER,
    payload: ageRangeFilter,
  }),
};

/**
 * Fonctions utilitaires pour le filtrage et la recherche des patients.
 * Ces fonctions encapsulent la logique métier de filtrage et sont optimisées
 * pour les performances avec les sélecteurs React.
 */

/**
 * Calcule la plage de dates correspondant à un filtre de période donné.
 * Utilise la date actuelle pour déterminer dynamiquement les périodes relatives.
 *
 * @param tag - Le tag de filtre de période sélectionné
 * @returns Objet contenant les dates de début et fin, ou null si aucun filtre
 */
const getDateRangeFilter = (tag: PatientFilterByDateRangeTag) => {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  switch (tag) {
    case PatientFilterByDateRangeTag.THIS_MONTH:
      return {
        start: new Date(currentYear, currentMonth, 1),
        end: new Date(currentYear, currentMonth + 1, 0),
      };

    case PatientFilterByDateRangeTag.LAST_MONTH:
      return {
        start: new Date(currentYear, currentMonth - 1, 1),
        end: new Date(currentYear, currentMonth, 0),
      };

    case PatientFilterByDateRangeTag.LAST_THIRD_MONTH:
      return {
        start: new Date(currentYear, currentMonth - 3, 1),
        end: now,
      };

    default:
      return null;
  }
};

/**
 * Vérifie si une date donnée appartient à une plage de dates spécifiée.
 * Utilisée pour filtrer les patients selon leur date d'enregistrement.
 *
 * @param dateString - La date à vérifier au format string
 * @param dateRange - La plage de dates (start/end) ou null pour aucun filtre
 * @returns true si la date est dans la plage ou si aucune plage n'est définie
 */
const matchesDateRange = (
  dateString: string,
  dateRange: { start: Date; end: Date } | null
): boolean => {
  if (!dateRange) return true;

  const date = new Date(dateString);
  return date >= dateRange.start && date <= dateRange.end;
};

/**
 * Configuration Fuse.js pour la recherche textuelle avancée des patients.
 * Définit les champs de recherche, leurs poids relatifs et les paramètres de recherche.
 * Optimisé pour rechercher dans les informations de contact et les noms des patients.
 */
const fuseOptions = {
  keys: [
    { name: 'name', weight: 0.4 },
    { name: 'contact.email', weight: 0.3 },
    { name: 'contact.tel', weight: 0.2 },
    { name: 'parents.mother', weight: 0.05 },
    { name: 'parents.father', weight: 0.05 },
  ],
  threshold: 0.3,
  includeScore: true,
};

/**
 * Vérifie si un patient correspond au texte de recherche fourni.
 * Utilise Fuse.js pour une recherche floue et flexible sur plusieurs champs.
 *
 * @param patient - Le patient à tester
 * @param searchText - Le texte de recherche (vide pour désactiver le filtre)
 * @returns true si le patient correspond ou si aucun texte n'est fourni
 */
const matchesSearchText = (
  patient: PatientDto,
  searchText: string
): boolean => {
  if (!searchText.trim()) return true;

  const fuse = new Fuse([patient], fuseOptions);
  const results = fuse.search(searchText);

  return results.length > 0;
};

/**
 * Vérifie si un patient correspond au filtre de sexe sélectionné.
 *
 * @param patient - Le patient à tester
 * @param genderFilter - Le filtre de sexe appliqué
 * @returns true si le patient correspond au filtre ou si ALL est sélectionné
 */
const matchesGenderFilter = (
  patient: PatientDto,
  genderFilter: GenderFilter
): boolean => {
  if (genderFilter === GenderFilter.ALL) return true;
  return patient.gender === genderFilter;
};

/**
 * Vérifie si un patient appartient à la tranche d'âge sélectionnée.
 * Calcule l'âge en mois à partir de la date d'anniversaire.
 *
 * @param patient - Le patient à tester
 * @param ageRangeFilter - La tranche d'âge sélectionnée
 * @returns true si le patient est dans la tranche ou si ALL est sélectionné
 */
const matchesAgeRangeFilter = (
  patient: PatientDto,
  ageRangeFilter: AgeRangeFilter
): boolean => {
  if (ageRangeFilter === AgeRangeFilter.ALL) return true;

  const birthday = new Date(patient.birthday);
  const now = new Date();
  const ageInMonths =
    (now.getFullYear() - birthday.getFullYear()) * 12 +
    (now.getMonth() - birthday.getMonth());

  switch (ageRangeFilter) {
    case AgeRangeFilter.ZERO_TO_TWELVE_MONTHS:
      return ageInMonths >= 0 && ageInMonths < 12;
    case AgeRangeFilter.TWELVE_TO_TWENTY_FOUR_MONTHS:
      return ageInMonths >= 12 && ageInMonths < 24;
    case AgeRangeFilter.OVER_TWENTY_FOUR_MONTHS:
      return ageInMonths >= 24;
    default:
      return true;
  }
};

/**
 * Trie un tableau de patients selon les critères spécifiés.
 * Crée une copie du tableau pour éviter de modifier l'original.
 * Supporte le tri par date de création, anniversaire et nom.
 *
 * @param patients - Le tableau de patients à trier
 * @param sortBy - Le critère de tri à appliquer
 * @param sortOrder - L'ordre de tri (ascendant ou descendant)
 * @returns Un nouveau tableau trié (copie immuable)
 */
const sortPatients = (
  patients: PatientDto[],
  sortBy: SortBy,
  sortOrder: SortOrder
): PatientDto[] => {
  return [...patients].sort((a, b) => {
    let aValue: string | number;
    let bValue: string | number;

    switch (sortBy) {
      case SortBy.CREATED_AT:
        aValue = new Date(a.createdAt).getTime();
        bValue = new Date(b.createdAt).getTime();
        break;
      case SortBy.BIRTHDAY:
        aValue = new Date(a.birthday).getTime();
        bValue = new Date(b.birthday).getTime();
        break;
      case SortBy.NAME:
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortOrder === SortOrder.ASC ? -1 : 1;
    if (aValue > bValue) return sortOrder === SortOrder.ASC ? 1 : -1;
    return 0;
  });
};

// Contexte
/**
 * Contexte React pour la gestion d'état de la page des patients.
 * Fournit un accès global à l'état et aux actions de gestion des patients
 * dans toute l'arborescence des composants enfants.
 */
const PatientsPageContext = createContext<PatientsPageContextType | undefined>(
  undefined
);

// Provider
/**
 * Props du composant PatientsPageProvider.
 * Définit les propriétés acceptées par le provider de contexte.
 */
export interface PatientsPageProviderProps {
  /** Les composants enfants qui auront accès au contexte */
  children: React.ReactNode;
}

/**
 * Provider React pour le contexte PatientsPage.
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
export const PatientsPageProvider: React.FC<PatientsPageProviderProps> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(patientsPageReducer, initialState);

  // Actions avec useCallback pour éviter les re-renders inutiles
  const setPatients = useCallback((patients: PatientDto[]) => {
    dispatch(patientsPageActions.setPatients(patients));
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    dispatch(patientsPageActions.setLoading(loading));
  }, []);

  const setError = useCallback((error: string | null) => {
    dispatch(patientsPageActions.setError(error));
  }, []);

  const setSearchText = useCallback((text: string) => {
    dispatch(patientsPageActions.setSearchText(text));
  }, []);

  const setFilterTag = useCallback((tag: PatientFilterByDateRangeTag) => {
    dispatch(patientsPageActions.setFilterTag(tag));
  }, []);

  const setSelectedPatientIds = useCallback((ids: string[]) => {
    dispatch(patientsPageActions.setSelectedPatientIds(ids));
  }, []);

  const togglePatientSelection = useCallback((id: string) => {
    dispatch(patientsPageActions.togglePatientSelection(id));
  }, []);

  const clearSelection = useCallback(() => {
    dispatch(patientsPageActions.clearSelection());
  }, []);

  const toggleControlsVisibility = useCallback(() => {
    dispatch(patientsPageActions.toggleControlsVisibility());
  }, []);
  const toggleAddPatientBottomSheet = useCallback((val?: boolean) => {
    dispatch(patientsPageActions.toggleAddPatientBottomSheet(val));
  }, []);

  const clearError = useCallback(() => {
    dispatch(patientsPageActions.clearError());
  }, []);

  const refreshPatients = useCallback(() => {
    dispatch(patientsPageActions.refreshPatients());
  }, []);

  const setSortBy = useCallback((sortBy: SortBy) => {
    dispatch(patientsPageActions.setSortBy(sortBy));
  }, []);

  const setSortOrder = useCallback((sortOrder: SortOrder) => {
    dispatch(patientsPageActions.setSortOrder(sortOrder));
  }, []);

  const setGenderFilter = useCallback((genderFilter: GenderFilter) => {
    dispatch(patientsPageActions.setGenderFilter(genderFilter));
  }, []);

  const setAgeRangeFilter = useCallback((ageRangeFilter: AgeRangeFilter) => {
    dispatch(patientsPageActions.setAgeRangeFilter(ageRangeFilter));
  }, []);

  // Sélecteurs optimisés avec useMemo
  const dateRange = useMemo(
    () => getDateRangeFilter(state.filterTag),
    [state.filterTag]
  );

  const filteredPatients = useMemo(() => {
    let filtered = state.patients.filter(patient => {
      // Filtrage par date (date d'enregistrement)
      const matchesDate = matchesDateRange(patient.registrationDate, dateRange);
      if (!matchesDate) return false;

      // Filtrage par recherche
      const matchesSearch = matchesSearchText(patient, state.searchText);
      if (!matchesSearch) return false;

      // Filtrage par sexe
      const matchesGender = matchesGenderFilter(patient, state.genderFilter);
      if (!matchesGender) return false;

      // Filtrage par tranche d'âge
      const matchesAge = matchesAgeRangeFilter(patient, state.ageRangeFilter);
      if (!matchesAge) return false;

      return true;
    });

    // Tri des patients
    filtered = sortPatients(filtered, state.sortBy, state.sortOrder);

    return filtered;
  }, [
    state.patients,
    state.filterTag,
    state.searchText,
    state.genderFilter,
    state.ageRangeFilter,
    state.sortBy,
    state.sortOrder,
  ]);

  const selectedPatients = useMemo(() => {
    return state.patients.filter(patient =>
      state.selectedPatientIds.includes(String(patient.id))
    );
  }, [state.patients, state.selectedPatientIds]);

  const hasPatients = state.patients.length > 0;
  const patientsCount = state.patients.length;
  const filteredCount = filteredPatients.length;
  const selectedCount = selectedPatients.length;

  const contextValue: PatientsPageContextType = useMemo(
    () => ({
      ...state,
      setPatients,
      setLoading,
      setError,
      setSearchText,
      setFilterTag,
      setSelectedPatientIds,
      togglePatientSelection,
      clearSelection,
      toggleControlsVisibility,
      toggleAddPatientBottomSheet,
      clearError,
      refreshPatients,
      setSortBy,
      setSortOrder,
      setGenderFilter,
      setAgeRangeFilter,
      filteredPatients,
      selectedPatients,
      hasPatients,
      patientsCount,
      filteredCount,
      selectedCount,
    }),
    [
      state,
      setPatients,
      setLoading,
      setError,
      setSearchText,
      setFilterTag,
      setSelectedPatientIds,
      togglePatientSelection,
      clearSelection,
      toggleControlsVisibility,
      toggleAddPatientBottomSheet,
      clearError,
      refreshPatients,
      setSortBy,
      setSortOrder,
      setGenderFilter,
      setAgeRangeFilter,
      filteredPatients,
      selectedPatients,
      hasPatients,
      patientsCount,
      filteredCount,
      selectedCount,
    ]
  );

  return React.createElement(
    PatientsPageContext.Provider,
    { value: contextValue },
    children
  );
};

// Hook personnalisé avec memoization
/**
 * Hook personnalisé pour accéder au contexte PatientsPage.
 * Fournit un accès typé et sécurisé à l'état et aux actions du contexte.
 * Lève une erreur si utilisé en dehors d'un PatientsPageProvider.
 *
 * @returns L'objet contexte complet avec état, actions et sélecteurs
 * @throws Error si le hook est utilisé en dehors du provider
 */
export const usePatientsPage = (): PatientsPageContextType => {
  const context = useContext(PatientsPageContext);
  if (context === undefined) {
    throw new Error(
      'usePatientsPage must be used within a PatientsPageProvider'
    );
  }
  return context;
};

// Hooks spécialisés avec memoization
/**
 * Hook spécialisé pour accéder uniquement à l'état du contexte PatientsPage.
 * Optimisé avec useMemo pour éviter les re-renders inutiles des composants
 * qui n'ont besoin que des données d'état.
 *
 * @returns Objet contenant uniquement les propriétés d'état du contexte
 */
export const usePatientsPageState = () => {
  const context = usePatientsPage();
  return useMemo(
    () => ({
      patients: context.patients,
      loading: context.loading,
      error: context.error,
      searchText: context.searchText,
      filterTag: context.filterTag,
      selectedPatientIds: context.selectedPatientIds,
      lastUpdated: context.lastUpdated,
      showControls: context.showControls,
      showAddPatientBottomSheet: context.showAddPatientBottomSheet,
      sortBy: context.sortBy,
      sortOrder: context.sortOrder,
      genderFilter: context.genderFilter,
      ageRangeFilter: context.ageRangeFilter,
    }),
    [
      context.patients,
      context.loading,
      context.error,
      context.searchText,
      context.filterTag,
      context.selectedPatientIds,
      context.lastUpdated,
      context.showControls,
      context.showAddPatientBottomSheet,
      context.sortBy,
      context.sortOrder,
      context.genderFilter,
      context.ageRangeFilter,
    ]
  );
};

/**
 * Hook spécialisé pour accéder uniquement aux actions du contexte PatientsPage.
 * Optimisé avec useMemo pour éviter les re-renders inutiles des composants
 * qui n'ont besoin que des fonctions d'action.
 *
 * @returns Objet contenant uniquement les fonctions d'action du contexte
 */
export const usePatientsPageActions = () => {
  const context = usePatientsPage();
  return useMemo(
    () => ({
      setPatients: context.setPatients,
      setLoading: context.setLoading,
      setError: context.setError,
      setSearchText: context.setSearchText,
      setFilterTag: context.setFilterTag,
      setSelectedPatientIds: context.setSelectedPatientIds,
      togglePatientSelection: context.togglePatientSelection,
      clearSelection: context.clearSelection,
      toggleControlsVisibility: context.toggleControlsVisibility,
      toggleAddPatientBottomSheet: context.toggleAddPatientBottomSheet,
      clearError: context.clearError,
      refreshPatients: context.refreshPatients,
      setSortBy: context.setSortBy,
      setSortOrder: context.setSortOrder,
      setGenderFilter: context.setGenderFilter,
      setAgeRangeFilter: context.setAgeRangeFilter,
    }),
    [
      context.setPatients,
      context.setLoading,
      context.setError,
      context.setSearchText,
      context.setFilterTag,
      context.setSelectedPatientIds,
      context.togglePatientSelection,
      context.clearSelection,
      context.toggleControlsVisibility,
      context.toggleAddPatientBottomSheet,
      context.clearError,
      context.refreshPatients,
      context.setSortBy,
      context.setSortOrder,
      context.setGenderFilter,
      context.setAgeRangeFilter,
    ]
  );
};

/**
 * Hook spécialisé pour accéder uniquement aux sélecteurs du contexte PatientsPage.
 * Optimisé avec useMemo pour éviter les re-renders inutiles des composants
 * qui n'ont besoin que des données calculées (sélecteurs).
 *
 * @returns Objet contenant uniquement les sélecteurs calculés du contexte
 */
export const usePatientsPageSelectors = () => {
  const context = usePatientsPage();
  return useMemo(
    () => ({
      filteredPatients: context.filteredPatients,
      selectedPatients: context.selectedPatients,
      hasPatients: context.hasPatients,
      patientsCount: context.patientsCount,
      filteredCount: context.filteredCount,
      selectedCount: context.selectedCount,
    }),
    [
      context.filteredPatients,
      context.selectedPatients,
      context.hasPatients,
      context.patientsCount,
      context.filteredCount,
      context.selectedCount,
    ]
  );
};
