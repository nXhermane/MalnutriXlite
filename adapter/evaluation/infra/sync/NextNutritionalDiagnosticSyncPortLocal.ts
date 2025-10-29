import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { next_nutritional_diagnostics } from '../repository.expo/db';
import { NextNutritionalDiagnosticPersistenceDto } from '../dtos/core';

export class NextNutritionalDiagnosticSyncPortLocal extends BaseSQLiteSyncPort<
  'next_nutritional_diagnostic',
  NextNutritionalDiagnosticPersistenceDto,
  typeof next_nutritional_diagnostics
> {
  readonly entityType = 'next_nutritional_diagnostic' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, next_nutritional_diagnostics);
  }
}
