import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { DailyJournalPersistenceDto } from '../dtos/core';

export class DailyCareJournalSyncPortCloud extends BaseFirebaseSyncPort<
  'daily_care_journal',
  DailyJournalPersistenceDto
> {
  readonly entityType = 'daily_care_journal' as const;
  protected collectionName = 'daily_care_journals';
}
