import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { medical_records } from '../repository.expo/db';
import { MedicalRecordPersistenceDto } from '../dtos';

export class MedicalRecordSyncPortLocal extends BaseSQLiteSyncPort<
  'medical_record',
  MedicalRecordPersistenceDto,
  typeof medical_records
> {
  readonly entityType = 'medical_record' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, medical_records);
  }
}
