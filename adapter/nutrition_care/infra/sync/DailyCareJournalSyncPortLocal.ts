import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { daily_care_journals } from '../repository.expo/db/nutrition_care.schema';
import { DailyJournalPersistenceDto } from '../dtos/core';

export class DailyCareJournalSyncPortLocal extends BaseSQLiteSyncPort<
  'daily_care_journal',
  DailyJournalPersistenceDto,
  typeof daily_care_journals
> {
  readonly entityType = 'daily_care_journal' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, daily_care_journals);
  }
}
