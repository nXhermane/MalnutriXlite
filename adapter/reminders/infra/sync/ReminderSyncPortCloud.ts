import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';
import { ReminderPersistenceDto } from '../dtos';

export class ReminderSyncPortCloud extends BaseFirebaseSyncPort<
  'reminder',
  ReminderPersistenceDto
> {
  readonly entityType = 'reminder' as const;
  protected collectionName = 'reminders';
}
