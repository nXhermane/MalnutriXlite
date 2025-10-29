import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';

export class CarePhaseSyncPortCloud extends BaseFirebaseSyncPort<
  'care_phase',
  any
> {
  readonly entityType = 'care_phase' as const;
  protected collectionName = 'care_phases';
}
