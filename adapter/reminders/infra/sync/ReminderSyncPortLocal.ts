import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { ReminderPersistenceDto } from '../dtos';
import { reminders } from '../repository.expo/db';

export class ReminderSyncPortLocal extends BaseSQLiteSyncPort<
  'reminder',
  ReminderPersistenceDto,
  typeof reminders
> {
  readonly entityType = 'reminder' as const;

  constructor(expo: SQLiteDatabase) {
    // SQLiteDatabase
    super(expo, reminders);
  }
}
