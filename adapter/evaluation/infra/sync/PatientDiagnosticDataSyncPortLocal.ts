import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { patient_diagnostic_data } from '../repository.expo/db/evaluation.schema';
import { PatientDiagnosticDataPersistenceDto } from '../dtos/core';

export class PatientDiagnosticDataSyncPortLocal extends BaseSQLiteSyncPort<
  'patient_diagnostic_data',
  PatientDiagnosticDataPersistenceDto,
  typeof patient_diagnostic_data
> {
  readonly entityType = 'patient_diagnostic_data' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, patient_diagnostic_data);
  }
}
