import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BIOLOGICAL_DEFAULT_TEMPLATE } from '@/src/constants/ui';

const BIOLOGICAL_STORAGE_KEY = 'biological_selected_markers';

export function useBiologicalFieldSelector() {
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Charger les biomarqueurs sélectionnés depuis AsyncStorage
  useEffect(() => {
    const loadSelectedFields = async () => {
      try {
        setIsLoading(true);
        const stored = await AsyncStorage.getItem(BIOLOGICAL_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setSelectedFields(Array.isArray(parsed) ? parsed : []);
        } else {
          // Si rien n'est stocké, utiliser le template par défaut
          setSelectedFields([...BIOLOGICAL_DEFAULT_TEMPLATE]);
        }
      } catch (err) {
        console.error('Erreur chargement biomarqueurs:', err);
        setError('Erreur de chargement des biomarqueurs');
        setSelectedFields([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadSelectedFields();
  }, []);

  // Sauvegarder les changements dans AsyncStorage
  const saveSelectedFields = useCallback(async (fields: string[]) => {
    try {
      await AsyncStorage.setItem(
        BIOLOGICAL_STORAGE_KEY,
        JSON.stringify(fields)
      );
    } catch (err) {
      console.error('Erreur sauvegarde biomarqueurs:', err);
      setError('Erreur de sauvegarde des biomarqueurs');
    }
  }, []);

  // Basculer la sélection d'un biomarqueur
  const toggleField = useCallback(
    (fieldId: string) => {
      setSelectedFields(prev => {
        const newFields = prev.includes(fieldId)
          ? prev.filter(id => id !== fieldId)
          : [...prev, fieldId];

        saveSelectedFields(newFields);
        return newFields;
      });
    },
    [saveSelectedFields]
  );

  // Réinitialiser au template par défaut
  const resetToDefault = useCallback(() => {
    // Pour les biomarqueurs, nous gardons vide par défaut
    // Le template par défaut sera géré au niveau UI
    setSelectedFields([...BIOLOGICAL_DEFAULT_TEMPLATE]);
    saveSelectedFields([...BIOLOGICAL_DEFAULT_TEMPLATE]);
  }, [saveSelectedFields]);

  // Tout vider
  const clearAll = useCallback(() => {
    setSelectedFields([]);
    saveSelectedFields([]);
  }, [saveSelectedFields]);

  // Nombre total de champs sélectionnés
  const totalSelected = selectedFields.length;

  return {
    selectedFields,
    toggleField,
    resetToDefault,
    clearAll,
    isLoading,
    error,
    totalSelected,
  };
}
