import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { NutritionalAssessmentResultPersistenceDto } from '../dtos/core';

export class NutritionalAssessmentResultSyncPortCloud extends BaseFirebaseSyncPort<
  'nutritional_assessment_result',
  NutritionalAssessmentResultPersistenceDto
> {
  readonly entityType = 'nutritional_assessment_result' as const;
  protected collectionName = 'nutritional_assessment_results';
}
