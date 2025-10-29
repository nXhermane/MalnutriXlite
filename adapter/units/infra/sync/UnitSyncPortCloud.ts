import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { UnitPersistenceDto } from '../dtos';

export class UnitSyncPortCloud extends BaseFirebaseSyncPort<
  'unit',
  UnitPersistenceDto
> {
  readonly entityType = 'unit' as const;
  protected collectionName = 'units';
}
