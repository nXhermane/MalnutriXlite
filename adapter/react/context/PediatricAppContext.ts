import { UserContext } from '@/adapter/user';
import { createContext } from 'react';
import { EvaluationContext } from '../../evaluation';
import {
  NextNutritionalDiagnosticSyncPortCloud,
  NextNutritionalDiagnosticSyncPortLocal,
  NutritionalAssessmentResultSyncPortCloud,
  NutritionalAssessmentResultSyncPortLocal,
  NutritionalDiagnosticSyncPortCloud,
  NutritionalDiagnosticSyncPortLocal,
  PatientDiagnosticDataSyncPortCloud,
  PatientDiagnosticDataSyncPortLocal,
} from '../../evaluation/infra/sync';
import { MedicalRecordContext } from '../../medical_record';
import {
  MedicalRecordSyncPortCloud,
  MedicalRecordSyncPortLocal,
} from '../../medical_record/infra/sync';
import * as MedicalNextSync from '../../medical_record/next/infra/sync';
import { NutritionCareContext } from '../../nutrition_care';
import {
  CarePhaseSyncPortCloud,
  CarePhaseSyncPortLocal,
  DailyCareActionSyncPortCloud,
  DailyCareActionSyncPortLocal,
  DailyCareJournalSyncPortCloud,
  DailyCareJournalSyncPortLocal,
  DailyCareRecordSyncPortCloud,
  DailyCareRecordSyncPortLocal,
  DailyMonitoringTaskSyncPortCloud,
  DailyMonitoringTaskSyncPortLocal,
  MessageSyncPortCloud,
  MessageSyncPortLocal,
  MonitoringParameterSyncPortCloud,
  MonitoringParameterSyncPortLocal,
  OnGoingTreatmentSyncPortCloud,
  OnGoingTreatmentSyncPortLocal,
  PatientCareSessionCoreSyncPortCloud,
  PatientCareSessionCoreSyncPortLocal,
  PatientCareSessionNextSyncPortCloud,
  PatientCareSessionNextSyncPortLocal,
  PatientCurrentStateSyncPortCloud,
  PatientCurrentStateSyncPortLocal,
} from '../../nutrition_care/infra/sync';
import { PatientContext } from '../../patient';
import {
  PatientSyncPortCloud,
  PatientSyncPortLocal,
} from '../../patient/infra/sync';
import {
  ReminderSyncPortCloud,
  ReminderSyncPortLocal,
} from '../../reminders/infra/sync';
import { UnitContext } from '../../units';
import { ReminderContext } from './../../reminders';
import { NextMedicalRecordContext } from '@/adapter/medical_record/next';

export interface PediatricAppContextType {
  // Services from Patient BC
  patientService: ReturnType<typeof PatientContext.prototype.getService>;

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
    clinicalSign: ReturnType<
      typeof EvaluationContext.prototype.getClinicalSignReferenceService
    >;
    clinicalNutritionalAnalysis: ReturnType<
      typeof EvaluationContext.prototype.getClinicalNutritionalAnalysisService
    >;
    nutritionalRisk: ReturnType<
      typeof EvaluationContext.prototype.getNutritionalRiskFactorService
    >;
    biochemicalReference: ReturnType<
      typeof EvaluationContext.prototype.getBiochemicalReferenceService
    >;
    biologicalAnalysis: ReturnType<
      typeof EvaluationContext.prototype.getBiologicalAnalysisService
    >;
    diagnosticRule: ReturnType<
      typeof EvaluationContext.prototype.getDiagnosticRuleService
    >;
    nutritionalDiagnostic: ReturnType<
      typeof EvaluationContext.prototype.getNutritionalDiagnosticService
    >;
    validateMeasurements: ReturnType<
      typeof EvaluationContext.prototype.getValidatePatientMeasurementsService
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
    patientOrchestrator: ReturnType<
      typeof EvaluationContext.prototype.getPatientOrchestrator
    >;
    formulaField: ReturnType<
      typeof EvaluationContext.prototype.getFormulaFieldService
    >;
    makeClinicalSignInterpretation: ReturnType<
      typeof EvaluationContext.prototype.getMakeClinicalSignDataInterpretationService
    >;
    normalizeData: ReturnType<
      typeof EvaluationContext.prototype.getNormalizeDataService
    >;
  };

  // Services from MedicalRecord BC
  medicalRecordService: ReturnType<
    typeof MedicalRecordContext.prototype.getMedicalRecordService
  >;
  nextMedicalRecordService: ReturnType<
    typeof NextMedicalRecordContext.prototype.getService
  >;

  // Services from NutritionCare BC
  nutritionCareServices: {
    appetiteTest: ReturnType<
      typeof NutritionCareContext.prototype.getAppetiteTestService
    >;
    complication: ReturnType<
      typeof NutritionCareContext.prototype.getComplicationService
    >;
    medicine: ReturnType<
      typeof NutritionCareContext.prototype.getMedicineService
    >;
    milk: ReturnType<typeof NutritionCareContext.prototype.getMilkService>;
    orientation: ReturnType<
      typeof NutritionCareContext.prototype.getOrientationService
    >;
    patientCareSession: ReturnType<
      typeof NutritionCareContext.prototype.getPatientCareSessionService
    >;
    nextMedicine: ReturnType<
      typeof NutritionCareContext.prototype.getNextMedicineService
    >;
    carePhaseReference: ReturnType<
      typeof NutritionCareContext.prototype.getCarePhaseReferenceService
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
    nextCommunication: ReturnType<
      typeof NutritionCareContext.prototype.getNextCommunicationService
    >;
    nextCompletion: ReturnType<
      typeof NutritionCareContext.prototype.getNextCompletionService
    >;
    nextDailyCareAction: ReturnType<
      typeof NutritionCareContext.prototype.getNextDailyCareActionService
    >;
    nextDailyCareRecord: ReturnType<
      typeof NutritionCareContext.prototype.getNextDailyCareRecordService
    >;
    nextDailyMonitoringTask: ReturnType<
      typeof NutritionCareContext.prototype.getNextDailyMonitoringTaskService
    >;
    nextMonitoringParameter: ReturnType<
      typeof NutritionCareContext.prototype.getNextMonitoringParameterService
    >;
    nextOnGoingTreatment: ReturnType<
      typeof NutritionCareContext.prototype.getNextOnGoingTreatmentService
    >;
    nextOrchestration: ReturnType<
      typeof NutritionCareContext.prototype.getNextOrchestrationService
    >;
    nextPatientCareSession: ReturnType<
      typeof NutritionCareContext.prototype.getNextPatientCareSessionService
    >;
  };

  // Services from Unit BC
  unitService: ReturnType<typeof UnitContext.prototype.getService>;
  // Services from Reminder BC
  reminderService: ReturnType<
    typeof ReminderContext.prototype.getReminderService
  >;
  user: {
    service: ReturnType<typeof UserContext.prototype.getService>;
    firebaseAuth: ReturnType<
      typeof UserContext.prototype.getFirebaseAuthAdapter
    >;
  };

  // Sync Ports for synchronization
  syncPorts: {
    patient: { local: PatientSyncPortLocal; cloud: PatientSyncPortCloud };
    medical_record: {
      local: MedicalRecordSyncPortLocal;
      cloud: MedicalRecordSyncPortCloud;
    };
    next_medical_record: {
      local: MedicalNextSync.MedicalRecordSyncPortLocal;
      cloud: MedicalNextSync.MedicalRecordSyncPortCloud;
    };
    nutritional_diagnostic: {
      local: NutritionalDiagnosticSyncPortLocal;
      cloud: NutritionalDiagnosticSyncPortCloud;
    };
    next_nutritional_diagnostic: {
      local: NextNutritionalDiagnosticSyncPortLocal;
      cloud: NextNutritionalDiagnosticSyncPortCloud;
    };
    patient_diagnostic_data: {
      local: PatientDiagnosticDataSyncPortLocal;
      cloud: PatientDiagnosticDataSyncPortCloud;
    };
    nutritional_assessment_result: {
      local: NutritionalAssessmentResultSyncPortLocal;
      cloud: NutritionalAssessmentResultSyncPortCloud;
    };
    patient_care_session: {
      local: PatientCareSessionCoreSyncPortLocal;
      cloud: PatientCareSessionCoreSyncPortCloud;
    };
    patient_current_state: {
      local: PatientCurrentStateSyncPortLocal;
      cloud: PatientCurrentStateSyncPortCloud;
    };
    daily_care_journal: {
      local: DailyCareJournalSyncPortLocal;
      cloud: DailyCareJournalSyncPortCloud;
    };
    daily_monitoring_task: {
      local: DailyMonitoringTaskSyncPortLocal;
      cloud: DailyMonitoringTaskSyncPortCloud;
    };
    patient_care_session_next: {
      local: PatientCareSessionNextSyncPortLocal;
      cloud: PatientCareSessionNextSyncPortCloud;
    };
    daily_care_record: {
      local: DailyCareRecordSyncPortLocal;
      cloud: DailyCareRecordSyncPortCloud;
    };
    daily_care_action: {
      local: DailyCareActionSyncPortLocal;
      cloud: DailyCareActionSyncPortCloud;
    };
    on_going_treatment: {
      local: OnGoingTreatmentSyncPortLocal;
      cloud: OnGoingTreatmentSyncPortCloud;
    };
    care_phase: {
      local: CarePhaseSyncPortLocal;
      cloud: CarePhaseSyncPortCloud;
    };
    message: { local: MessageSyncPortLocal; cloud: MessageSyncPortCloud };
    monitoring_parameter: {
      local: MonitoringParameterSyncPortLocal;
      cloud: MonitoringParameterSyncPortCloud;
    };
    reminder: { local: ReminderSyncPortLocal; cloud: ReminderSyncPortCloud };
  };
}

export const PediatricAppContext = createContext<
  PediatricAppContextType | undefined
>(undefined);
