import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';

export class DailyMonitoringTaskSyncPortCloud extends BaseFirebaseSyncPort<
  'daily_monitoring_task',
  any
> {
  readonly entityType = 'daily_monitoring_task' as const;
  protected collectionName = 'daily_monitoring_tasks';
}
