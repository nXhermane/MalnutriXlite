import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { PatientCareSessionPersistenceDto } from '../dtos/core';

export class PatientCareSessionCoreSyncPortCloud extends BaseFirebaseSyncPort<
  'patient_care_session_core',
  PatientCareSessionPersistenceDto
> {
  readonly entityType = 'patient_care_session_core' as const;
  protected collectionName = 'patient_care_sessions';
}
