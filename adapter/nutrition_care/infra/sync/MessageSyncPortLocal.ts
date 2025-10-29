import { SQLiteDatabase } from 'expo-sqlite';
import { BaseSQLiteSyncPort } from '../../../shared/sync/ports/base/BaseSQLiteSyncPort';
import { messages } from '../repository.expo/db/nutrition_care.schema';

export class MessageSyncPortLocal extends BaseSQLiteSyncPort<
  'message',
  any,
  typeof messages
> {
  readonly entityType = 'message' as const;

  constructor(expo: SQLiteDatabase) {
    super(expo, messages);
  }
}
