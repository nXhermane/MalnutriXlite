import {
  GrowthStandard,
  StandardShape,
  GrowthIndicatorRange,
  BiochemicalRangeStatus,
  GrowthRefChartAndTableCodes,
} from '@core/constants';
import { EntityPersistenceDto } from '../../../../shared';

export interface NextNutritionalAssessmentResultPersistenceDto
  extends EntityPersistenceDto {
  growthIndicatorValues: {
    code: string;
    unit: string;
    reference: {
      standard: `${GrowthStandard}`;
      sourceType: `${StandardShape}`;
      source: `${GrowthRefChartAndTableCodes}`;
    };
    valueRange: `${GrowthIndicatorRange}`;
    interpretation: string;
    value: number;
    isValid: boolean;
    computedValue: [xAxis: number, yAxis: number];
  }[];
  clinicalAnalysis: {
    clinicalSign: string;
    suspectedNutrients: { nutrient: string; effect: 'deficiency' | 'excess' }[];
    recommendedTests: {
      testName: string;
      reason: string;
    }[];
  }[];
  biologicalInterpretation: {
    code: string;
    interpretation: string[];
    status?: `${BiochemicalRangeStatus}`;
  }[];
  globalDiagnostics: { code: string; name: string ,usedCriterionDesc: string  }[];
}
