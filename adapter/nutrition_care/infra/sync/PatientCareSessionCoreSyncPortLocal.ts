import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { patient_care_sessions } from '../repository.expo/db/nutrition_care.schema';
import { PatientCareSessionPersistenceDto } from '../dtos/core';

export class PatientCareSessionCoreSyncPortLocal extends BaseSQLiteSyncPort<
  'patient_care_session_core',
  PatientCareSessionPersistenceDto,
  typeof patient_care_sessions
> {
  readonly entityType = 'patient_care_session_core' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, patient_care_sessions);
  }
}
