import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { nutritional_diagnostics } from '../repository.expo/db';
import { NutritionalDiagnosticPersistenceDto } from '../dtos/core';

export class NutritionalDiagnosticSyncPortLocal extends BaseSQLiteSyncPort<
  'nutritional_diagnostic',
  NutritionalDiagnosticPersistenceDto,
  typeof nutritional_diagnostics
> {
  readonly entityType = 'nutritional_diagnostic' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, nutritional_diagnostics);
  }
}
