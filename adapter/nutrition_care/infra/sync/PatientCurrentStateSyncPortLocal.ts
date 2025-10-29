import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { patient_current_states } from '../repository.expo/db/nutrition_care.schema';
import { PatientCurrentStatePersistenceDto } from '../dtos/core';

export class PatientCurrentStateSyncPortLocal extends BaseSQLiteSyncPort<
  'patient_current_state',
  PatientCurrentStatePersistenceDto,
  typeof patient_current_states
> {
  readonly entityType = 'patient_current_state' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, patient_current_states);
  }
}
