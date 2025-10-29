import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';

export class MonitoringParameterSyncPortCloud extends BaseFirebaseSyncPort<
  'monitoring_parameter',
  any
> {
  readonly entityType = 'monitoring_parameter' as const;
  protected collectionName = 'monitoring_parameters';
}
