import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { PatientDiagnosticDataPersistenceDto } from '../dtos/core';

export class PatientDiagnosticDataSyncPortCloud extends BaseFirebaseSyncPort<
  'patient_diagnostic_data',
  PatientDiagnosticDataPersistenceDto
> {
  readonly entityType = 'patient_diagnostic_data' as const;
  protected collectionName = 'patient_diagnostic_data';
}
