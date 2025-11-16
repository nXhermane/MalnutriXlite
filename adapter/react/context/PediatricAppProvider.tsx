
import { IEventBus } from '@shared';
import { SQLiteDatabase } from 'expo-sqlite';
import React, { ReactNode, useState } from 'react';
import { EvaluationContext } from '../../evaluation';
import { NutritionCareContext } from '../../nutrition_care';
import { IndexedDBConnection } from '../../shared';
import { UnitContext } from '../../units';
import {
  PediatricAppContext,
  PediatricAppContextType,
} from './PediatricAppContext';

interface PediatricAppProviderProps {
  children: ReactNode;
  dbConnection: IndexedDBConnection | null;
  expo: SQLiteDatabase | null;
  eventBus: IEventBus;
}

export const PediatricAppProvider: React.FC<PediatricAppProviderProps> = ({
  children,
  dbConnection,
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
      // NOTE: ici on utilise la technique d'injection différée donc faite attention
      const evaluationContext = EvaluationContext.init(
        dbConnection,
        expo,
        eventBus
      );

      const unitContext = UnitContext.init(dbConnection, expo, eventBus);

      const nutritionCareContext = NutritionCareContext.init(
        dbConnection,
        expo,
        eventBus
      );
      const value: PediatricAppContextType = {
        // Get services from Patient BC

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
          nextClinicalAnalysis: evaluationContext.getNextClinicalAnalysis(),
          nextClinicalRefs: evaluationContext.getNextClinicalRefService(),
          nextNutritionalRiskFactors:
            evaluationContext.getNextNutritionalRiskFactorService(),
          nextDiagnosticRule: evaluationContext.getNextDiagnosticRule(),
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
  }, [expo, dbConnection]);

  return (
    <PediatricAppContext.Provider value={pediatricApp}>
      {children}
    </PediatricAppContext.Provider>
  );
};
