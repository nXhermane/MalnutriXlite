import { AnthroSystemCodes, CLINICAL_SIGNS, ConditionResult, OBSERVATIONS } from "@/core/constants";
import { NutritionalEvaluationContext } from "./ports";

/**
 * Valeurs par défaut pour le contexte d'évaluation nutritionnelle
 * Les valeurs sont définies de manière à ne pas déclencher de diagnostic par défaut
 */
export const DEFAULT_NUTRITIONAL_CONTEXT: Required<NutritionalEvaluationContext> = {
  // Z-scores par défaut à 0 (valeur normale)
  [AnthroSystemCodes.WFLH_UNISEX]: 0,
  [AnthroSystemCodes.WFLH]: 0,
  [AnthroSystemCodes.WFA]: 0,
  [AnthroSystemCodes.HFA]: 0,
  [AnthroSystemCodes.BMI_FOR_AGE]: 0,
  [AnthroSystemCodes.WFH_UNISEX_NCHS]: 0,

  // Mesures directes par défaut
  [AnthroSystemCodes.MUAC]: 135, // Valeur normale (>= 125mm)
  [AnthroSystemCodes.AGE_IN_MONTH]: 24, // 2 ans par défaut

  // Signes cliniques absents par défaut
  [CLINICAL_SIGNS.EDEMA]: ConditionResult.False,
  [OBSERVATIONS.MUSCLE_LOSS]: ConditionResult.False,
};
