import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { next_medical_records } from '../repository.expo/db';
import { MedicalRecordPersistenceDto } from '../dtos';

export class MedicalRecordSyncPortLocal extends BaseSQLiteSyncPort<
  'next_medical_record',
  MedicalRecordPersistenceDto,
  typeof next_medical_records
> {
  readonly entityType = 'next_medical_record' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, next_medical_records);
  }
}
