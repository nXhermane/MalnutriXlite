import { ConditionResult, Result } from '@/core/shared';
import { DiagnosticResult, DiagnosticRule } from '../../models';
import { AnthroSystemCodes, CLINICAL_SIGNS, OBSERVATIONS } from '@/core/constants';

/**
 * @interface NutritionalEvaluationContext
 * @description Represents the context for a nutritional evaluation, containing various anthropometric measurements, clinical signs, and observations.
 */
export interface NutritionalEvaluationContext  {
  /**
   * @property {number} [AnthroSystemCodes.WFLH_UNISEX] - Z-score for Weight-for-Length/Height (unisex, WHO standards).
   */
  [AnthroSystemCodes.WFLH_UNISEX]?: number;
  /**
   * @property {number} [AnthroSystemCodes.WFLH] - Z-score for Weight-for-Length/Height (legacy).
   */
  [AnthroSystemCodes.WFLH]?: number;
  /**
   * @property {number} [AnthroSystemCodes.WFA] - Z-score for Weight-for-Age.
   */
  [AnthroSystemCodes.WFA]?: number;
  /**
   * @property {number} [AnthroSystemCodes.HFA] - Z-score for Height-for-Age.
   */
  [AnthroSystemCodes.HFA]?: number;
  /**
   * @property {number} [AnthroSystemCodes.BMI_FOR_AGE] - Z-score for BMI-for-Age.
   */
  [AnthroSystemCodes.BMI_FOR_AGE]?: number;
  /**
   * @property {number} [AnthroSystemCodes.WFH_UNISEX_NCHS] - Z-score for Weight-for-Height (NCHS standards).
   */
  [AnthroSystemCodes.WFH_UNISEX_NCHS]?: number;

  /**
   * @property {number} [AnthroSystemCodes.MUAC] - Mid-Upper Arm Circumference in millimeters.
   */
  [AnthroSystemCodes.MUAC]?: number;
  /**
   * @property {number} [AnthroSystemCodes.AGE_IN_MONTH] - Age in months.
   */
  [AnthroSystemCodes.AGE_IN_MONTH]?: number;

  /**
   * @property {('True'|'False')} [CLINICAL_SIGNS.EDEMA] - Presence of bilateral edema.
   */
  [CLINICAL_SIGNS.EDEMA]?: typeof ConditionResult['True' | 'False'];
  
  /**
   * @property {('True'|'False')} [OBSERVATIONS.MUSCLE_LOSS] - Signs of marasmus (muscle loss).
   */
  [OBSERVATIONS.MUSCLE_LOSS]?: typeof ConditionResult['True' | 'False'];
}

/**
 * @interface IDiagnosticEvaluator
 * @description Evaluates a set of diagnostic rules against a given nutritional evaluation context.
 */
export interface IDiagnosticEvaluator {
  /**
   * @method evaluate
   * @description Evaluates a set of diagnostic rules against a given nutritional evaluation context.
   * @param {DiagnosticRule[]} rules - The diagnostic rules to evaluate.
   * @param {NutritionalEvaluationContext} context - The context for the nutritional evaluation.
   * @returns {Result<DiagnosticResult[]>} A Result object containing an array of diagnostic results if successful, or an error.
   */
  evaluate(
    rules: DiagnosticRule[],
    context: NutritionalEvaluationContext
  ): Result<DiagnosticResult[]>;
}