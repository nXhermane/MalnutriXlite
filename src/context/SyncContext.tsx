import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import {
  SyncOrchestrator,
  SyncService,
  ActionQueue,
  QueueStorageSQLite,
  ConflictResolver,
} from '../../adapter/shared/sync';
import { useDatabase } from './DatabaseContext';
import { useSyncPorts } from '../../adapter/react/context';
import {
  PatientSyncPortLocal,
  PatientSyncPortCloud,
} from '../../adapter/patient/infra/sync';
import {
  MedicalRecordSyncPortLocal,
  MedicalRecordSyncPortCloud,
} from '../../adapter/medical_record/infra/sync';
import {
  NutritionalDiagnosticSyncPortLocal,
  NutritionalDiagnosticSyncPortCloud,
  PatientDiagnosticDataSyncPortLocal,
  PatientDiagnosticDataSyncPortCloud,
  NutritionalAssessmentResultSyncPortLocal,
  NutritionalAssessmentResultSyncPortCloud,
  NextNutritionalDiagnosticSyncPortCloud,
  NextNutritionalDiagnosticSyncPortLocal,
} from '../../adapter/evaluation/infra/sync';
import {
  PatientCareSessionCoreSyncPortLocal,
  PatientCareSessionCoreSyncPortCloud,
  PatientCurrentStateSyncPortLocal,
  PatientCurrentStateSyncPortCloud,
  DailyCareJournalSyncPortLocal,
  DailyCareJournalSyncPortCloud,
  DailyMonitoringTaskSyncPortLocal,
  DailyMonitoringTaskSyncPortCloud,
  PatientCareSessionNextSyncPortLocal,
  PatientCareSessionNextSyncPortCloud,
  DailyCareRecordSyncPortLocal,
  DailyCareRecordSyncPortCloud,
  DailyCareActionSyncPortLocal,
  DailyCareActionSyncPortCloud,
  OnGoingTreatmentSyncPortLocal,
  OnGoingTreatmentSyncPortCloud,
  CarePhaseSyncPortLocal,
  CarePhaseSyncPortCloud,
  MessageSyncPortLocal,
  MessageSyncPortCloud,
  MonitoringParameterSyncPortLocal,
  MonitoringParameterSyncPortCloud,
} from '../../adapter/nutrition_care/infra/sync';
import {
  ReminderSyncPortLocal,
  ReminderSyncPortCloud,
} from '../../adapter/reminders/infra/sync';
import * as MedicalNextSync from '@/adapter/medical_record/next/infra/sync';

// Type pour les ports de synchronisation
export interface SyncPortsType {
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
  care_phase: { local: CarePhaseSyncPortLocal; cloud: CarePhaseSyncPortCloud };
  message: { local: MessageSyncPortLocal; cloud: MessageSyncPortCloud };
  monitoring_parameter: {
    local: MonitoringParameterSyncPortLocal;
    cloud: MonitoringParameterSyncPortCloud;
  };
  reminder: { local: ReminderSyncPortLocal; cloud: ReminderSyncPortCloud };
}

export interface SyncContextType {
  orchestrator: SyncOrchestrator | null;
  isInitialized: boolean;
}

const SyncContext = createContext<SyncContextType>({
  orchestrator: null,
  isInitialized: false,
});

export interface SyncProviderProps {
  children: ReactNode;
}

export const SyncProvider: React.FC<SyncProviderProps> = ({ children }) => {
  const { db, dbOpened } = useDatabase();
  const syncPorts = useSyncPorts();
  const [orchestrator, setOrchestrator] = useState<SyncOrchestrator | null>(
    null
  );
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (dbOpened && db && syncPorts && !isInitialized) {
      try {
        // Créer l'ActionQueue avec le storage SQLite
        const queueStorage = new QueueStorageSQLite(db);
        const actionQueue = ActionQueue.getInstance(queueStorage);

        // Créer le ConflictResolver
        const conflictResolver = new ConflictResolver();

        // Créer le service de synchronisation avec l'ActionQueue et le ConflictResolver
        const syncService = new SyncService(actionQueue, conflictResolver);

        // Enregistrer tous les ports de synchronisation
        registerAllSyncPorts(syncService, syncPorts);

        // Créer l'orchestrateur
        const syncOrchestrator = new SyncOrchestrator(syncService);

        setOrchestrator(syncOrchestrator);
        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize sync orchestrator:', error);
      }
    }
  }, [dbOpened, db, isInitialized, syncPorts]);

  return (
    <SyncContext.Provider value={{ orchestrator, isInitialized }}>
      {children}
    </SyncContext.Provider>
  );
};

/**
 * Enregistre tous les ports de synchronisation auprès du SyncService
 */
function registerAllSyncPorts(
  syncService: SyncService,
  syncPorts: SyncPortsType
) {
  // Patient
  syncService.registerSyncPorts(
    'patient',
    syncPorts.patient.local,
    syncPorts.patient.cloud
  );

  // Medical Record
  syncService.registerSyncPorts(
    'medical_record',
    syncPorts.medical_record.local,
    syncPorts.medical_record.cloud
  );

  // Evaluation entities
  syncService.registerSyncPorts(
    'nutritional_diagnostic',
    syncPorts.nutritional_diagnostic.local,
    syncPorts.nutritional_diagnostic.cloud
  );
  syncService.registerSyncPorts(
    'patient_diagnostic_data',
    syncPorts.patient_diagnostic_data.local,
    syncPorts.patient_diagnostic_data.cloud
  );
  syncService.registerSyncPorts(
    'nutritional_assessment_result',
    syncPorts.nutritional_assessment_result.local,
    syncPorts.nutritional_assessment_result.cloud
  );

  // Nutrition Care entities
  syncService.registerSyncPorts(
    'patient_care_session',
    syncPorts.patient_care_session.local,
    syncPorts.patient_care_session.cloud
  );
  syncService.registerSyncPorts(
    'patient_current_state',
    syncPorts.patient_current_state.local,
    syncPorts.patient_current_state.cloud
  );
  syncService.registerSyncPorts(
    'daily_care_journal',
    syncPorts.daily_care_journal.local,
    syncPorts.daily_care_journal.cloud
  );
  syncService.registerSyncPorts(
    'daily_monitoring_task',
    syncPorts.daily_monitoring_task.local,
    syncPorts.daily_monitoring_task.cloud
  );
  syncService.registerSyncPorts(
    'patient_care_session_next',
    syncPorts.patient_care_session_next.local,
    syncPorts.patient_care_session_next.cloud
  );
  syncService.registerSyncPorts(
    'daily_care_record',
    syncPorts.daily_care_record.local,
    syncPorts.daily_care_record.cloud
  );
  syncService.registerSyncPorts(
    'daily_care_action',
    syncPorts.daily_care_action.local,
    syncPorts.daily_care_action.cloud
  );
  syncService.registerSyncPorts(
    'on_going_treatment',
    syncPorts.on_going_treatment.local,
    syncPorts.on_going_treatment.cloud
  );
  syncService.registerSyncPorts(
    'care_phase',
    syncPorts.care_phase.local,
    syncPorts.care_phase.cloud
  );
  syncService.registerSyncPorts(
    'message',
    syncPorts.message.local,
    syncPorts.message.cloud
  );
  syncService.registerSyncPorts(
    'monitoring_parameter',
    syncPorts.monitoring_parameter.local,
    syncPorts.monitoring_parameter.cloud
  );

  // Reminders
  syncService.registerSyncPorts(
    'reminder',
    syncPorts.reminder.local,
    syncPorts.reminder.cloud
  );
}

export const useSyncContext = () => {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSyncContext must be used within a SyncProvider');
  }
  return context;
};
