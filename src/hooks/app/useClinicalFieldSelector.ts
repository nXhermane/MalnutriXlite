import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CLINICAL_DEFAULT_TEMPLATE,
  CLINICAL_FIELD_SELECTOR_STORAGE_KEY,
} from '@/src/constants/ui';

interface UseClinicalFieldSelectorOptions {
  /**
   * Template par défaut si aucune sauvegarde n'existe
   */
  defaultTemplate?: readonly string[];
  /**
   * Clé de stockage AsyncStorage
   */
  storageKey?: string;
}

interface ClinicalFieldSelectorState {
  selectedFields: string[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook pour gérer la sélection intelligente des champs cliniques
 * avec persistance automatique et template par défaut médical
 */
export function useClinicalFieldSelector(
  options: UseClinicalFieldSelectorOptions = {}
) {
  const {
    defaultTemplate = CLINICAL_DEFAULT_TEMPLATE,
    storageKey = CLINICAL_FIELD_SELECTOR_STORAGE_KEY,
  } = options;

  const [state, setState] = useState<ClinicalFieldSelectorState>({
    selectedFields: [],
    isLoading: true,
    error: null,
  });

  /**
   * Charge les sélections depuis AsyncStorage ou utilise le template par défaut
   */
  const loadSelections = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      const stored = await AsyncStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Validation basique des données stockées
        if (
          Array.isArray(parsed) &&
          parsed.every(item => typeof item === 'string')
        ) {
          setState(prev => ({
            ...prev,
            selectedFields: parsed,
            isLoading: false,
          }));
        } else {
          // Données corrompues, utiliser le template par défaut
          console.warn(
            'Données de sélection corrompues, utilisation du template par défaut'
          );
          setState(prev => ({
            ...prev,
            selectedFields: [...defaultTemplate],
            isLoading: false,
          }));
        }
      } else {
        // Aucune sauvegarde, utiliser le template par défaut
        setState(prev => ({
          ...prev,
          selectedFields: [...defaultTemplate],
          isLoading: false,
        }));
      }
    } catch (error) {
      console.error('Erreur lors du chargement des sélections:', error);
      setState(prev => ({
        ...prev,
        selectedFields: [...defaultTemplate],
        isLoading: false,
        error: 'Erreur de chargement des sélections',
      }));
    }
  }, [storageKey, defaultTemplate]);

  /**
   * Sauvegarde les sélections dans AsyncStorage
   */
  const saveSelections = useCallback(
    async (selections: string[]) => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(selections));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde des sélections:', error);
        setState(prev => ({
          ...prev,
          error: 'Erreur de sauvegarde des sélections',
        }));
      }
    },
    [storageKey]
  );

  /**
   * Bascule la sélection d'un champ
   */
  const toggleField = useCallback(
    (fieldCode: string) => {
      setState(prev => {
        const isSelected = prev.selectedFields.includes(fieldCode);
        const newSelections = isSelected
          ? prev.selectedFields.filter(code => code !== fieldCode)
          : [...prev.selectedFields, fieldCode];

        // Sauvegarde automatique (asynchrone)
        saveSelections(newSelections);

        return {
          ...prev,
          selectedFields: newSelections,
          error: null, // Réinitialiser l'erreur
        };
      });
    },
    [saveSelections]
  );

  /**
   * Réinitialise aux sélections par défaut
   */
  const resetToDefault = useCallback(() => {
    const defaultSelections = [...defaultTemplate];
    setState(prev => ({
      ...prev,
      selectedFields: defaultSelections,
      error: null,
    }));
    saveSelections(defaultSelections);
  }, [defaultTemplate, saveSelections]);

  /**
   * Désélectionne tous les champs
   */
  const clearAll = useCallback(() => {
    setState(prev => ({
      ...prev,
      selectedFields: [],
      error: null,
    }));
    saveSelections([]);
  }, [saveSelections]);

  /**
   * Vérifie si un champ est sélectionné
   */
  const isFieldSelected = useCallback(
    (fieldCode: string) => {
      return state.selectedFields.includes(fieldCode);
    },
    [state.selectedFields]
  );

  /**
   * Vérifie si un champ fait partie du template par défaut
   */
  const isDefaultField = useCallback(
    (fieldCode: string) => {
      return defaultTemplate.includes(fieldCode);
    },
    [defaultTemplate]
  );

  // Chargement initial
  useEffect(() => {
    loadSelections();
  }, [loadSelections]);

  return {
    // État
    selectedFields: state.selectedFields,
    isLoading: state.isLoading,
    error: state.error,

    // Actions
    toggleField,
    resetToDefault,
    clearAll,

    // Utilitaires
    isFieldSelected,
    isDefaultField,

    // Informations
    defaultTemplate: [...defaultTemplate],
    totalSelected: state.selectedFields.length,
  };
}
