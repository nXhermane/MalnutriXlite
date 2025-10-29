import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';

export class DailyCareActionSyncPortCloud extends BaseFirebaseSyncPort<
  'daily_care_action',
  any
> {
  readonly entityType = 'daily_care_action' as const;
  protected collectionName = 'daily_care_actions';
}
