import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { patient_care_session_aggregates } from '../repository.expo/db/nutrition_care.schema';

export class PatientCareSessionNextSyncPortLocal extends BaseSQLiteSyncPort<
  'patient_care_session_next',
  any,
  typeof patient_care_session_aggregates
> {
  readonly entityType = 'patient_care_session_next' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, patient_care_session_aggregates);
  }
}
