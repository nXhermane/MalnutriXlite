import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { patients } from '../repository.expo/db';
import { PatientPersistenceDto } from '../dtos';

export class PatientSyncPortLocal extends BaseSQLiteSyncPort<
  'patient',
  PatientPersistenceDto,
  typeof patients
> {
  readonly entityType = 'patient' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, patients);
  }
}
