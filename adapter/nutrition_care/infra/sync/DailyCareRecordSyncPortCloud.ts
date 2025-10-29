import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';

export class DailyCareRecordSyncPortCloud extends BaseFirebaseSyncPort<
  'daily_care_record',
  any
> {
  readonly entityType = 'daily_care_record' as const;
  protected collectionName = 'daily_care_records';
}
