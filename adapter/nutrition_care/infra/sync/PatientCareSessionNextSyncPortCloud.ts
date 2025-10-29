import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';

export class PatientCareSessionNextSyncPortCloud extends BaseFirebaseSyncPort<
  'patient_care_session_next',
  any
> {
  readonly entityType = 'patient_care_session_next' as const;
  protected collectionName = 'patient_care_session_aggregates';
}
