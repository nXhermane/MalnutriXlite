import { DATA_POINTS, OBSERVATIONS, VITAL_SIGNS } from "@/core/constants";

/**
 * Template par défaut des champs cliniques pour l'évaluation nutritionnelle
 * Sélectionné selon les signes cliniques les plus fréquents en malnutrition
 */
export const CLINICAL_DEFAULT_TEMPLATE = [
  // Signes digestifs (diarrhée, vomissements)
  DATA_POINTS.LIQUID_STOOL_COUNT, // Nombre de selles liquides par jour
  DATA_POINTS.VOMITING_COUNT,     // Nombre de vomissements

  // Signes d'œdème (marqueur de kwashiorkor)
  OBSERVATIONS.EDEMA_PRESENCE,    // Présence d'œdèmes

  // Signes cutanés (carences en vitamines/protéines)
  OBSERVATIONS.SKIN_CHANGES,      // Altérations cutanées

  // Signes capillaires (carences en protéines/zinc)
  OBSERVATIONS.HAIR_CHANGES,      // Altérations capillaires

  // État général (signe de gravité)
  DATA_POINTS.GENERAL_CONDITION,  // État général altéré

  // Température (fièvre/infection)
  VITAL_SIGNS.TEMPERATURE,        // Température corporelle
] as const;

/**
 * Clé de stockage AsyncStorage pour la persistance des sélections
 */
export const CLINICAL_FIELD_SELECTOR_STORAGE_KEY = '@clinical_field_selection';

/**
 * Version du template pour gérer les migrations futures
 */
export const CLINICAL_TEMPLATE_VERSION = '1.0.0';
