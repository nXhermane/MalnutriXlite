import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { monitoring_parameters } from '../repository.expo/db/nutrition_care.schema';

export class MonitoringParameterSyncPortLocal extends BaseSQLiteSyncPort<
  'monitoring_parameter',
  any,
  typeof monitoring_parameters
> {
  readonly entityType = 'monitoring_parameter' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, monitoring_parameters);
  }
}
