// Interfaces spécifiques par entité synchronisable
import type { ISyncPort } from '../syncTypes';

export * from './base';

export type IPatientSyncPort = ISyncPort<'patient'>;
export type IMedicalRecordSyncPort = ISyncPort<'medical_record'>;
export type INutritionalDiagnosticSyncPort =
  ISyncPort<'nutritional_diagnostic'>;
export type IPatientDiagnosticDataSyncPort =
  ISyncPort<'patient_diagnostic_data'>;
export type INutritionalAssessmentResultSyncPort =
  ISyncPort<'nutritional_assessment_result'>;
export type IReminderSyncPort = ISyncPort<'reminder'>;
export type IDailyCareJournalSyncPort = ISyncPort<'daily_care_journal'>;
export type IPatientCurrentStateSyncPort = ISyncPort<'patient_current_state'>;
export type IPatientCareSessionCoreSyncPort =
  ISyncPort<'patient_care_session_core'>;
export type IDailyMonitoringTaskSyncPort = ISyncPort<'daily_monitoring_task'>;
export type IPatientCareSessionNextSyncPort =
  ISyncPort<'patient_care_session_next'>;
export type IDailyCareRecordSyncPort = ISyncPort<'daily_care_record'>;
export type IDailyCareActionSyncPort = ISyncPort<'daily_care_action'>;
export type IOnGoingTreatmentSyncPort = ISyncPort<'on_going_treatment'>;
export type ICarePhaseSyncPort = ISyncPort<'care_phase'>;
export type IMessageSyncPort = ISyncPort<'message'>;
export type IMonitoringParameterSyncPort = ISyncPort<'monitoring_parameter'>;

// Réexport des types de base
export type {
  ISyncPort,
  ISyncTransaction,
  SyncResult,
  SyncStatus,
  SyncAction,
} from '../syncTypes';
