import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { NutritionalDiagnosticPersistenceDto } from '../dtos/core';

export class NutritionalDiagnosticSyncPortCloud extends BaseFirebaseSyncPort<
  'nutritional_diagnostic',
  NutritionalDiagnosticPersistenceDto
> {
  readonly entityType = 'nutritional_diagnostic' as const;
  protected collectionName = 'nutritional_diagnostics';
}
