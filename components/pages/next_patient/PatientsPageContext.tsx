import React, { createContext, useContext, useReducer, useMemo, useCallback } from 'react';
import { PatientDto } from '@/core/patient/application/dtos/PatientDto';
import { PatientFilterByDateRangeTag } from '@/src/constants/ui/PatientFilterData';
import { Sex } from '@/core/shared/domain/shared/valueObjects/Gender';
import Fuse from 'fuse.js';

// Enums pour le tri et filtrage
export enum SortBy {
  CREATED_AT = 'createdAt',
  BIRTHDAY = 'birthday',
  NAME = 'name',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export enum GenderFilter {
  ALL = 'all',
  MALE = Sex.MALE,
  FEMALE = Sex.FEMALE,
}

export enum AgeRangeFilter {
  ALL = 'all',
  ZERO_TO_TWELVE_MONTHS = '0-12',
  TWELVE_TO_TWENTY_FOUR_MONTHS = '12-24',
  OVER_TWENTY_FOUR_MONTHS = '24+',
}

// Interfaces TypeScript
export interface PatientsPageState {
  patients: PatientDto[];
  loading: boolean;
  error: string | null;
  searchText: string;
  filterTag: PatientFilterByDateRangeTag;
  selectedPatientIds: string[];
  lastUpdated: Date | null;
  showControls: boolean;
  sortBy: SortBy;
  sortOrder: SortOrder;
  genderFilter: GenderFilter;
  ageRangeFilter: AgeRangeFilter;
}

export interface PatientsPageContextType extends PatientsPageState {
  // Actions
  setPatients: (patients: PatientDto[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSearchText: (text: string) => void;
  setFilterTag: (tag: PatientFilterByDateRangeTag) => void;
  setSelectedPatientIds: (ids: string[]) => void;
  togglePatientSelection: (id: string) => void;
  clearSelection: () => void;
  toggleControlsVisibility: () => void;
  clearError: () => void;
  refreshPatients: () => void;
  setSortBy: (sortBy: SortBy) => void;
  setSortOrder: (sortOrder: SortOrder) => void;
  setGenderFilter: (genderFilter: GenderFilter) => void;
  setAgeRangeFilter: (ageRangeFilter: AgeRangeFilter) => void;

  // Sélecteurs optimisés
  filteredPatients: PatientDto[];
  selectedPatients: PatientDto[];
  hasPatients: boolean;
  patientsCount: number;
  filteredCount: number;
  selectedCount: number;
}

// Types d'actions
export enum PatientsPageActionType {
  SET_PATIENTS = 'SET_PATIENTS',
  SET_LOADING = 'SET_LOADING',
  SET_ERROR = 'SET_ERROR',
  SET_SEARCH_TEXT = 'SET_SEARCH_TEXT',
  SET_FILTER_TAG = 'SET_FILTER_TAG',
  SET_SELECTED_PATIENT_IDS = 'SET_SELECTED_PATIENT_IDS',
  TOGGLE_PATIENT_SELECTION = 'TOGGLE_PATIENT_SELECTION',
  CLEAR_SELECTION = 'CLEAR_SELECTION',
  TOGGLE_CONTROLS_VISIBILITY = 'TOGGLE_CONTROLS_VISIBILITY',
  CLEAR_ERROR = 'CLEAR_ERROR',
  REFRESH_PATIENTS = 'REFRESH_PATIENTS',
  SET_SORT_BY = 'SET_SORT_BY',
  SET_SORT_ORDER = 'SET_SORT_ORDER',
  SET_GENDER_FILTER = 'SET_GENDER_FILTER',
  SET_AGE_RANGE_FILTER = 'SET_AGE_RANGE_FILTER',
}

export interface PatientsPageAction {
  type: PatientsPageActionType;
  payload?: any;
}

// État initial
const initialState: PatientsPageState = {
  patients: [],
  loading: false,
  error: null,
  searchText: '',
  filterTag: PatientFilterByDateRangeTag.ALL,
  selectedPatientIds: [],
  lastUpdated: null,
  showControls: true,
  sortBy: SortBy.CREATED_AT,
  sortOrder: SortOrder.DESC,
  genderFilter: GenderFilter.ALL,
  ageRangeFilter: AgeRangeFilter.ALL,
};

// Reducer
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

// Action creators
export const patientsPageActions = {
  setPatients: (patients: PatientDto[]) => ({
    type: PatientsPageActionType.SET_PATIENTS,
    payload: patients,
  }),

  setLoading: (loading: boolean) => ({
    type: PatientsPageActionType.SET_LOADING,
    payload: loading,
  }),

  setError: (error: string | null) => ({
    type: PatientsPageActionType.SET_ERROR,
    payload: error,
  }),

  setSearchText: (text: string) => ({
    type: PatientsPageActionType.SET_SEARCH_TEXT,
    payload: text,
  }),

  setFilterTag: (tag: PatientFilterByDateRangeTag) => ({
    type: PatientsPageActionType.SET_FILTER_TAG,
    payload: tag,
  }),

  setSelectedPatientIds: (ids: string[]) => ({
    type: PatientsPageActionType.SET_SELECTED_PATIENT_IDS,
    payload: ids,
  }),

  togglePatientSelection: (id: string) => ({
    type: PatientsPageActionType.TOGGLE_PATIENT_SELECTION,
    payload: id,
  }),

  clearSelection: () => ({
    type: PatientsPageActionType.CLEAR_SELECTION,
  }),

  toggleControlsVisibility: () => ({
    type: PatientsPageActionType.TOGGLE_CONTROLS_VISIBILITY,
  }),

  clearError: () => ({
    type: PatientsPageActionType.CLEAR_ERROR,
  }),

  refreshPatients: () => ({
    type: PatientsPageActionType.REFRESH_PATIENTS,
  }),

  setSortBy: (sortBy: SortBy) => ({
    type: PatientsPageActionType.SET_SORT_BY,
    payload: sortBy,
  }),

  setSortOrder: (sortOrder: SortOrder) => ({
    type: PatientsPageActionType.SET_SORT_ORDER,
    payload: sortOrder,
  }),

  setGenderFilter: (genderFilter: GenderFilter) => ({
    type: PatientsPageActionType.SET_GENDER_FILTER,
    payload: genderFilter,
  }),

  setAgeRangeFilter: (ageRangeFilter: AgeRangeFilter) => ({
    type: PatientsPageActionType.SET_AGE_RANGE_FILTER,
    payload: ageRangeFilter,
  }),
};

// Fonctions utilitaires pour le filtrage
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

const matchesDateRange = (dateString: string, dateRange: { start: Date; end: Date } | null): boolean => {
  if (!dateRange) return true;

  const date = new Date(dateString);
  return date >= dateRange.start && date <= dateRange.end;
};

// Configuration Fuse.js pour la recherche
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

const matchesSearchText = (patient: PatientDto, searchText: string): boolean => {
  if (!searchText.trim()) return true;

  const fuse = new Fuse([patient], fuseOptions);
  const results = fuse.search(searchText);

  return results.length > 0;
};

const matchesGenderFilter = (patient: PatientDto, genderFilter: GenderFilter): boolean => {
  if (genderFilter === GenderFilter.ALL) return true;
  return patient.gender === genderFilter;
};

const matchesAgeRangeFilter = (patient: PatientDto, ageRangeFilter: AgeRangeFilter): boolean => {
  if (ageRangeFilter === AgeRangeFilter.ALL) return true;

  const birthday = new Date(patient.birthday);
  const now = new Date();
  const ageInMonths = (now.getFullYear() - birthday.getFullYear()) * 12 + (now.getMonth() - birthday.getMonth());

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

const sortPatients = (patients: PatientDto[], sortBy: SortBy, sortOrder: SortOrder): PatientDto[] => {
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
const PatientsPageContext = createContext<PatientsPageContextType | undefined>(undefined);

// Provider
export interface PatientsPageProviderProps {
  children: React.ReactNode;
}

export const PatientsPageProvider: React.FC<PatientsPageProviderProps> = ({ children }) => {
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
  const dateRange = useMemo(() => getDateRangeFilter(state.filterTag), [state.filterTag]);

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
  }, [state.patients, state.filterTag, state.searchText, state.genderFilter, state.ageRangeFilter, state.sortBy, state.sortOrder, dateRange]);

  const selectedPatients = useMemo(() => {
    return state.patients.filter(patient => state.selectedPatientIds.includes(String(patient.id)));
  }, [state.patients, state.selectedPatientIds]);

  const hasPatients = state.patients.length > 0;
  const patientsCount = state.patients.length;
  const filteredCount = filteredPatients.length;
  const selectedCount = selectedPatients.length;

  const contextValue: PatientsPageContextType = {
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
  };

  return React.createElement(
    PatientsPageContext.Provider,
    { value: contextValue },
    children
  );
};

// Hook personnalisé avec memoization
export const usePatientsPage = (): PatientsPageContextType => {
  const context = useContext(PatientsPageContext);
  if (context === undefined) {
    throw new Error('usePatientsPage must be used within a PatientsPageProvider');
  }
  return context;
};

// Hooks spécialisés avec memoization
export const usePatientsPageState = () => {
  const context = usePatientsPage();
  return useMemo(() => ({
    patients: context.patients,
    loading: context.loading,
    error: context.error,
    searchText: context.searchText,
    filterTag: context.filterTag,
    selectedPatientIds: context.selectedPatientIds,
    lastUpdated: context.lastUpdated,
    showControls: context.showControls,
    sortBy: context.sortBy,
    sortOrder: context.sortOrder,
    genderFilter: context.genderFilter,
    ageRangeFilter: context.ageRangeFilter,
  }), [
    context.patients,
    context.loading,
    context.error,
    context.searchText,
    context.filterTag,
    context.selectedPatientIds,
    context.lastUpdated,
    context.showControls,
    context.sortBy,
    context.sortOrder,
    context.genderFilter,
    context.ageRangeFilter,
  ]);
};

export const usePatientsPageActions = () => {
  const context = usePatientsPage();
  return useMemo(() => ({
    setPatients: context.setPatients,
    setLoading: context.setLoading,
    setError: context.setError,
    setSearchText: context.setSearchText,
    setFilterTag: context.setFilterTag,
    setSelectedPatientIds: context.setSelectedPatientIds,
    togglePatientSelection: context.togglePatientSelection,
    clearSelection: context.clearSelection,
    toggleControlsVisibility: context.toggleControlsVisibility,
    clearError: context.clearError,
    refreshPatients: context.refreshPatients,
    setSortBy: context.setSortBy,
    setSortOrder: context.setSortOrder,
    setGenderFilter: context.setGenderFilter,
    setAgeRangeFilter: context.setAgeRangeFilter,
  }), [
    context.setPatients,
    context.setLoading,
    context.setError,
    context.setSearchText,
    context.setFilterTag,
    context.setSelectedPatientIds,
    context.togglePatientSelection,
    context.clearSelection,
    context.toggleControlsVisibility,
    context.clearError,
    context.refreshPatients,
    context.setSortBy,
    context.setSortOrder,
    context.setGenderFilter,
    context.setAgeRangeFilter,
  ]);
};

export const usePatientsPageSelectors = () => {
  const context = usePatientsPage();
  return useMemo(() => ({
    filteredPatients: context.filteredPatients,
    selectedPatients: context.selectedPatients,
    hasPatients: context.hasPatients,
    patientsCount: context.patientsCount,
    filteredCount: context.filteredCount,
    selectedCount: context.selectedCount,
  }), [
    context.filteredPatients,
    context.selectedPatients,
    context.hasPatients,
    context.patientsCount,
    context.filteredCount,
    context.selectedCount,
  ]);
};