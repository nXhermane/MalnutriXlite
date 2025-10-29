import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { daily_care_actions } from '../repository.expo/db/nutrition_care.schema';

export class DailyCareActionSyncPortLocal extends BaseSQLiteSyncPort<
  'daily_care_action',
  any,
  typeof daily_care_actions
> {
  readonly entityType = 'daily_care_action' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, daily_care_actions);
  }
}
