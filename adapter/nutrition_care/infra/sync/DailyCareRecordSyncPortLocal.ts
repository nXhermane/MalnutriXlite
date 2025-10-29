import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { daily_care_records } from '../repository.expo/db/nutrition_care.schema';

export class DailyCareRecordSyncPortLocal extends BaseSQLiteSyncPort<
  'daily_care_record',
  any,
  typeof daily_care_records
> {
  readonly entityType = 'daily_care_record' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, daily_care_records);
  }
}
