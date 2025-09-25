export type ActionType = 'CREATE' | 'UPDATE' | 'DELETE';

export interface ActionItem {
  id: string;
  entityType: string;
  entityId: string;
  action: ActionType;
  data: string; // JSON string
  version: number;
  timestamp: Date;
}

export interface IQueueStorage {
  save(action: ActionItem): Promise<void>;
  getByEntityType(entityType: string): Promise<ActionItem[]>;
  getAll(): Promise<ActionItem[]>;
  delete(actionId: string): Promise<void>;
  consolidate(entityId: string, newAction: ActionItem): Promise<void>;
}
