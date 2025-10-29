import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { MedicalRecordPersistenceDto } from '../dtos';

export class MedicalRecordSyncPortCloud extends BaseFirebaseSyncPort<
  'medical_record',
  MedicalRecordPersistenceDto
> {
  readonly entityType = 'medical_record' as const;
  protected collectionName = 'medical_records';
}
