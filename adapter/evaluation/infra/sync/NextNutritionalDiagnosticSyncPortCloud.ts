import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { NextNutritionalDiagnosticPersistenceDto } from '../dtos';

export class NextNutritionalDiagnosticSyncPortCloud extends BaseFirebaseSyncPort<
  'next_nutritional_diagnostic',
  NextNutritionalDiagnosticPersistenceDto
> {
  readonly entityType = 'next_nutritional_diagnostic' as const;
  protected collectionName = 'next_nutritional_diagnostics';
}
