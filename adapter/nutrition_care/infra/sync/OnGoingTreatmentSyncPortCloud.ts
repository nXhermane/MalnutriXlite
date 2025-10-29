import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';

export class OnGoingTreatmentSyncPortCloud extends BaseFirebaseSyncPort<
  'on_going_treatment',
  any
> {
  readonly entityType = 'on_going_treatment' as const;
  protected collectionName = 'on_going_treatments';
}
