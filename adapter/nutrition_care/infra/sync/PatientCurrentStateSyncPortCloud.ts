import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { PatientCurrentStatePersistenceDto } from '../dtos/core';

export class PatientCurrentStateSyncPortCloud extends BaseFirebaseSyncPort<
  'patient_current_state',
  PatientCurrentStatePersistenceDto
> {
  readonly entityType = 'patient_current_state' as const;
  protected collectionName = 'patient_current_states';
}
