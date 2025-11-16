import { createContext } from 'react';
import { EvaluationContext } from '../../evaluation';
import { NutritionCareContext } from '../../nutrition_care';
import { UnitContext } from '../../units';

export interface PediatricAppContextType {
  // Services from Diagnostic BC
  evaluationServices: {
    anthropometricMeasure: ReturnType<
      typeof EvaluationContext.prototype.getAnthropometricMeasureService
    >;
    indicator: ReturnType<
      typeof EvaluationContext.prototype.getIndicatorService
    >;
    growthChart: ReturnType<
      typeof EvaluationContext.prototype.getGrowthReferenceChartService
    >;
    growthTable: ReturnType<
      typeof EvaluationContext.prototype.getGrowthReferenceTableService
    >;
    growthIndicatorValue: ReturnType<
      typeof EvaluationContext.prototype.getGrowthIndicatorValueService
    >;
    biochemicalReference: ReturnType<
      typeof EvaluationContext.prototype.getBiochemicalReferenceService
    >;
    biologicalAnalysis: ReturnType<
      typeof EvaluationContext.prototype.getBiologicalAnalysisService
    >;
    nutritionalDiagnostic: ReturnType<
      typeof EvaluationContext.prototype.getNutritionalDiagnosticService
    >;
    dataFields: ReturnType<
      typeof EvaluationContext.prototype.getDataFieldService
    >;
    nextClinicalRefs: ReturnType<
      typeof EvaluationContext.prototype.getNextClinicalRefService
    >;
    nextClinicalAnalysis: ReturnType<
      typeof EvaluationContext.prototype.getNextClinicalAnalysis
    >;
    nextNutritionalRiskFactors: ReturnType<
      typeof EvaluationContext.prototype.getNextNutritionalRiskFactorService
    >;
    nextDiagnosticRule: ReturnType<typeof EvaluationContext.prototype.getNextDiagnosticRule>;
    appetiteTest: ReturnType<
      typeof EvaluationContext.prototype.getAppetiteTest
    >;
    formulaField: ReturnType<
      typeof EvaluationContext.prototype.getFormulaFieldService
    >;
    normalizeData: ReturnType<
      typeof EvaluationContext.prototype.getNormalizeDataService
    >;
  };


  // Services from NutritionCare BC
  nutritionCareServices: {
    nextMedicine: ReturnType<
      typeof NutritionCareContext.prototype.getNextMedicineService
    >;
    nextNutritionalProduct: ReturnType<
      typeof NutritionCareContext.prototype.getNextNutritionalProductAppService
    >;
    nextMilk: ReturnType<
      typeof NutritionCareContext.prototype.getNextMilkAppService
    >;
    nextOrientation: ReturnType<
      typeof NutritionCareContext.prototype.getNextOrientationAppService
    >;
  };

  // Services from Unit BC
  unitService: ReturnType<typeof UnitContext.prototype.getService>;
}

export const PediatricAppContext = createContext<
  PediatricAppContextType | undefined
>(undefined);
