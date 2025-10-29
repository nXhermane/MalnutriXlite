import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { daily_monitoring_tasks } from '../repository.expo/db/nutrition_care.schema';

export class DailyMonitoringTaskSyncPortLocal extends BaseSQLiteSyncPort<
  'daily_monitoring_task',
  any,
  typeof daily_monitoring_tasks
> {
  readonly entityType = 'daily_monitoring_task' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, daily_monitoring_tasks);
  }
}
