import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { nutritional_assessment_results } from '../repository.expo/db/evaluation.schema';
import { NutritionalAssessmentResultPersistenceDto } from '../dtos/core';

export class NutritionalAssessmentResultSyncPortLocal extends BaseSQLiteSyncPort<
  'nutritional_assessment_result',
  NutritionalAssessmentResultPersistenceDto,
  typeof nutritional_assessment_results
> {
  readonly entityType = 'nutritional_assessment_result' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, nutritional_assessment_results);
  }
}
