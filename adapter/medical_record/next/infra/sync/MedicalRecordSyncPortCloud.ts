import { BaseFirebaseSyncPort } from '../../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { MedicalRecordPersistenceDto } from '../dtos';

export class MedicalRecordSyncPortCloud extends BaseFirebaseSyncPort<
  'next_medical_record',
  MedicalRecordPersistenceDto
> {
  readonly entityType = 'next_medical_record' as const;
  protected collectionName = 'next_medical_records';
}
