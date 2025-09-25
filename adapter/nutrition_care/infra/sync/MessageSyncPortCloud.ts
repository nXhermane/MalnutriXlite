import { BaseFirebaseSyncPort } from '../../../shared/sync/ports/base/BaseFirebaseSyncPort';

export class MessageSyncPortCloud extends BaseFirebaseSyncPort<'message', any> {
  readonly entityType = 'message' as const;
  protected collectionName = 'messages';
}
