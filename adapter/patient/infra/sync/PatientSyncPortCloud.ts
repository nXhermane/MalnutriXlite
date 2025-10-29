import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { PatientPersistenceDto } from '../dtos';

export class PatientSyncPortCloud extends BaseFirebaseSyncPort<
  'patient',
  PatientPersistenceDto
> {
  readonly entityType = 'patient' as const;
  protected collectionName = 'patients';
}
