import { ReminderContext } from '@/adapter/reminders';
import {
  ClinicalSignDataInterpretationACL,
  MeasurementValidationACLImpl,
  NormalizeAnthropomericDataACL,
  NormalizeDataFieldResponseACl,
} from '@/core/medical_record';
import { PatientACLImpl } from '@/core/sharedAcl';
import { IEventBus } from '@shared';
import { SQLiteDatabase } from 'expo-sqlite';
import React, { ReactNode, useState } from 'react';
import { EvaluationContext } from '../../evaluation';
import { MedicalRecordAcls, MedicalRecordContext } from '../../medical_record';
import { NutritionCareContext } from '../../nutrition_care';
import { PatientContext } from '../../patient';
import { IndexedDBConnection } from '../../shared';
import { UnitContext } from '../../units';
import { UserContext } from '../../user';
import {
  PediatricAppContext,
  PediatricAppContextType,
} from './PediatricAppContext';
import {
  NextMedicalRecordAcls,
  NextMedicalRecordContext,
} from '@/adapter/medical_record/next';
import * as NextMedicalRecordAcl from '@/adapter/medical_record/next/acl';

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
      const patientContext = PatientContext.init(dbConnection, expo, eventBus);
      const unitContext = UnitContext.init(dbConnection, expo, eventBus);

      const medicalRecordContext = MedicalRecordContext.init(
        dbConnection,
        expo,
        eventBus
      );
      const nextMedicalRecordContext = NextMedicalRecordContext.init(
        dbConnection,
        expo,
        eventBus
      );

      const medicalRecordAcls: MedicalRecordAcls = {
        patientAcl: new PatientACLImpl(patientContext.getService()),
        clinicalSignDataInterpreterACL: new ClinicalSignDataInterpretationACL(
          evaluationContext.getMakeClinicalSignDataInterpretationService()
        ),
        measurementACl: new MeasurementValidationACLImpl(
          evaluationContext.getValidatePatientMeasurementsService()
        ),
        normalizeAnthropometricDataACL: new NormalizeAnthropomericDataACL(
          evaluationContext.getNormalizeDataService()
        ),
        normalizeAndFillDataFieldResponseACL: new NormalizeDataFieldResponseACl(
          evaluationContext.getNormalizeDataService()
        ),
        evaluateAppetiteTestService: evaluationContext.getAppetiteTest(),
      };
      medicalRecordContext.setAcls(medicalRecordAcls);
      const nextMedicalRecordAcls: NextMedicalRecordAcls = {
        evaluateAppetiteTestService: evaluationContext.getAppetiteTest(),
        measurementValidationACL:
          new NextMedicalRecordAcl.MeasurementValidationACLImpl(
            evaluationContext.getValidatePatientMeasurementsService()
          ),
        normalizeAnthropometricDataACL:
          new NextMedicalRecordAcl.NormalizeAnthropometricDataACL(
            evaluationContext.getNormalizeDataService()
          ),
        normalizeDataFieldResponseACL:
          new NextMedicalRecordAcl.NormalizeDataFieldResponseACL(
            evaluationContext.getNormalizeDataService()
          ),
      };
      nextMedicalRecordContext.setAcls(nextMedicalRecordAcls);
      const nutritionCareContext = NutritionCareContext.init(
        dbConnection,
        expo,
        eventBus
      );

      const reminderContext = ReminderContext.init(
        dbConnection,
        expo,
        eventBus
      );
      const userContext = UserContext.init(dbConnection, expo, eventBus, {});
      const value: PediatricAppContextType = {
        // Get services from Patient BC
        patientService: patientContext.getService(),

        // Get services from Diagnostic BC
        evaluationServices: {
          anthropometricMeasure:
            evaluationContext.getAnthropometricMeasureService(),
          indicator: evaluationContext.getIndicatorService(),
          growthChart: evaluationContext.getGrowthReferenceChartService(),
          growthTable: evaluationContext.getGrowthReferenceTableService(),
          growthIndicatorValue:
            evaluationContext.getGrowthIndicatorValueService(),
          clinicalSign: evaluationContext.getClinicalSignReferenceService(),
          clinicalNutritionalAnalysis:
            evaluationContext.getClinicalNutritionalAnalysisService(),
          nutritionalRisk: evaluationContext.getNutritionalRiskFactorService(),
          biochemicalReference:
            evaluationContext.getBiochemicalReferenceService(),
          biologicalAnalysis: evaluationContext.getBiologicalAnalysisService(),
          diagnosticRule: evaluationContext.getDiagnosticRuleService(),
          nutritionalDiagnostic:
            evaluationContext.getNutritionalDiagnosticService(),
          validateMeasurements:
            evaluationContext.getValidatePatientMeasurementsService(),
          dataFields: evaluationContext.getDataFieldService(),
          nextClinicalAnalysis: evaluationContext.getNextClinicalAnalysis(),
          nextClinicalRefs: evaluationContext.getNextClinicalRefService(),
          nextNutritionalRiskFactors:
            evaluationContext.getNextNutritionalRiskFactorService(),
          nextDiagnosticRule: evaluationContext.getNextDiagnosticRule(),
          appetiteTest: evaluationContext.getAppetiteTest(),
          patientOrchestrator: evaluationContext.getPatientOrchestrator(),
          formulaField: evaluationContext.getFormulaFieldService(),
          makeClinicalSignInterpretation:
            evaluationContext.getMakeClinicalSignDataInterpretationService(),
          normalizeData: evaluationContext.getNormalizeDataService(),
        },

        // Get service from MedicalRecord BC
        medicalRecordService: medicalRecordContext.getMedicalRecordService(),
        nextMedicalRecordService: nextMedicalRecordContext.getService(),
        // Get services from NutritionCare BC
        nutritionCareServices: {
          appetiteTest: nutritionCareContext.getAppetiteTestService(),
          complication: nutritionCareContext.getComplicationService(),
          medicine: nutritionCareContext.getMedicineService(),
          milk: nutritionCareContext.getMilkService(),
          orientation: nutritionCareContext.getOrientationService(),
          patientCareSession:
            nutritionCareContext.getPatientCareSessionService(),
          nextMedicine: nutritionCareContext.getNextMedicineService(),
          carePhaseReference:
            nutritionCareContext.getCarePhaseReferenceService(),
          nextNutritionalProduct:
            nutritionCareContext.getNextNutritionalProductAppService(),
          nextMilk: nutritionCareContext.getNextMilkAppService(),
          nextOrientation: nutritionCareContext.getNextOrientationAppService(),
          nextCommunication: nutritionCareContext.getNextCommunicationService(),
          nextCompletion: nutritionCareContext.getNextCompletionService(),
          nextDailyCareAction:
            nutritionCareContext.getNextDailyCareActionService(),
          nextDailyCareRecord:
            nutritionCareContext.getNextDailyCareRecordService(),
          nextDailyMonitoringTask:
            nutritionCareContext.getNextDailyMonitoringTaskService(),
          nextMonitoringParameter:
            nutritionCareContext.getNextMonitoringParameterService(),
          nextOnGoingTreatment:
            nutritionCareContext.getNextOnGoingTreatmentService(),
          nextOrchestration: nutritionCareContext.getNextOrchestrationService(),
          nextPatientCareSession:
            nutritionCareContext.getNextPatientCareSessionService(),
        },

        // Get service from Unit BC
        unitService: unitContext.getService(),
        reminderService: reminderContext.getReminderService(),
        user: {
          firebaseAuth: userContext.getFirebaseAuthAdapter(),
          service: userContext.getService(),
        },
        // Get sync ports from all contexts
        syncPorts: {
          patient: patientContext.getSyncPorts(),
          medical_record: medicalRecordContext.getSyncPorts(),
          next_medical_record: nextMedicalRecordContext.getSyncPorts(),
          nutritional_diagnostic:
            evaluationContext.getSyncPorts().nutritional_diagnostic,
          next_nutritional_diagnostic:
            evaluationContext.getSyncPorts().next_nutritional_diagnostic,
          patient_diagnostic_data:
            evaluationContext.getSyncPorts().patient_diagnostic_data,
          nutritional_assessment_result:
            evaluationContext.getSyncPorts().nutritional_assessment_result,
          patient_care_session:
            nutritionCareContext.getSyncPorts().patientCareSessionCore,
          patient_current_state:
            nutritionCareContext.getSyncPorts().patientCurrentState,
          daily_care_journal:
            nutritionCareContext.getSyncPorts().dailyCareJournal,
          daily_monitoring_task:
            nutritionCareContext.getSyncPorts().dailyMonitoringTask,
          patient_care_session_next:
            nutritionCareContext.getSyncPorts().patientCareSessionNext,
          daily_care_record:
            nutritionCareContext.getSyncPorts().dailyCareRecord,
          daily_care_action:
            nutritionCareContext.getSyncPorts().dailyCareAction,
          on_going_treatment:
            nutritionCareContext.getSyncPorts().onGoingTreatment,
          care_phase: nutritionCareContext.getSyncPorts().carePhase,
          message: nutritionCareContext.getSyncPorts().message,
          monitoring_parameter:
            nutritionCareContext.getSyncPorts().monitoringParameter,
          reminder: reminderContext.getSyncPorts(),
        },
      };
      setPediatricApp(value);

      return () => {
        evaluationContext.dispose();
        medicalRecordContext.dispose();
        nextMedicalRecordContext.dispose();
        nutritionCareContext.dispose();
        patientContext.dispose();
        unitContext.dispose();
        reminderContext.dispose();
        userContext.dispose();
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
