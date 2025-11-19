
import { IEventBus } from '@shared';
import { SQLiteDatabase } from 'expo-sqlite';
import React, { ReactNode, useState } from 'react';
import { EvaluationContext } from '../../evaluation';
import { NutritionCareContext } from '../../nutrition_care';
import { UnitContext } from '../../units';
import {
  PediatricAppContext,
  PediatricAppContextType,
} from './PediatricAppContext';

interface PediatricAppProviderProps {
  children: ReactNode;
  expo: SQLiteDatabase | null;
  eventBus: IEventBus;
}

export const PediatricAppProvider: React.FC<PediatricAppProviderProps> = ({
  children,
  expo,
  eventBus,
}) => {
  const [pediatricApp, setPediatricApp] = useState<PediatricAppContextType>(
    {} as PediatricAppContextType
  );

  // Clean up function to properly dispose contexts when component unmounts
  React.useEffect(() => {
    const initPediatricApp = () => {
      // Initialize all bounded contexts
      const evaluationContext = EvaluationContext.init(
        expo,
        eventBus
      );

      const unitContext = UnitContext.init( expo, eventBus);

      const nutritionCareContext = NutritionCareContext.init(
        expo,
        eventBus
      );
      const value: PediatricAppContextType = {
        // Get services from Diagnostic BC
        evaluationServices: {
          anthropometricMeasure:
            evaluationContext.getAnthropometricMeasureService(),
          indicator: evaluationContext.getIndicatorService(),
          growthChart: evaluationContext.getGrowthReferenceChartService(),
          growthTable: evaluationContext.getGrowthReferenceTableService(),
          growthIndicatorValue:
            evaluationContext.getGrowthIndicatorValueService(),
          biochemicalReference:
            evaluationContext.getBiochemicalReferenceService(),
          biologicalAnalysis: evaluationContext.getBiologicalAnalysisService(),
          nutritionalDiagnostic:
            evaluationContext.getNutritionalDiagnosticService(),
          dataFields: evaluationContext.getDataFieldService(),
          clinicalAnalysis: evaluationContext.getNextClinicalAnalysis(),
          clinicalRefs: evaluationContext.getNextClinicalRefService(),
          nutritionalRiskFactors:
            evaluationContext.getNextNutritionalRiskFactorService(),
          diagnosticRule: evaluationContext.getNextDiagnosticRule(),
          appetiteTest: evaluationContext.getAppetiteTest(),
          formulaField: evaluationContext.getFormulaFieldService(),
          normalizeData: evaluationContext.getNormalizeDataService(),
        },

        // Get services from NutritionCare BC
        nutritionCareServices: {
          nextMedicine: nutritionCareContext.getNextMedicineService(),
          nextNutritionalProduct:
            nutritionCareContext.getNextNutritionalProductAppService(),
          nextMilk: nutritionCareContext.getNextMilkAppService(),
          nextOrientation: nutritionCareContext.getNextOrientationAppService(),
        },

        // Get service from Unit BC
        unitService: unitContext.getService(),
        reset: async () => {
          await evaluationContext.reset();
          await nutritionCareContext.reset();
          await unitContext.reset();
        },  
      };
      setPediatricApp(value);

      return () => {
        evaluationContext.dispose();
        nutritionCareContext.dispose();
        unitContext.dispose();
      };
    };

    const dispose = initPediatricApp();

    return () => dispose();
  }, [expo]);

  return (
    <PediatricAppContext.Provider value={pediatricApp}>
      {children}
    </PediatricAppContext.Provider>
  );
};
