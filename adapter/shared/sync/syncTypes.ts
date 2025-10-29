// Interfaces de base pour la synchronisation
export interface ISyncPort<EntityType extends string> {
  readonly entityType: EntityType;
  exists(entityId: string): Promise<boolean>;
  getRawData(entityId: string): Promise<any | null>; // PersistenceDTO
  saveRaw(data: any): Promise<void>; // PersistenceDTO
  updateRaw(entityId: string, data: any): Promise<void>; // PersistenceDTO
  deleteRaw(entityId: string): Promise<void>;
  getAllRaw(): Promise<any[]>; // PersistenceDTO[]
  beginTransaction(): Promise<ISyncTransaction>;
}

export interface ISyncTransaction {
  commit(): Promise<void>;
  rollback(): Promise<void>;
}

// Résultat de synchronisation
export interface SyncResult {
  success: boolean;
  details: Array<{
    entity: string;
    status: 'success' | 'error' | 'skipped';
    message?: string;
    error?: string;
  }>;
}

// Statuts de synchronisation
export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

// Types d'actions de synchronisation
export type SyncAction = 'push' | 'pull' | 'full_sync';

// Événements de progression de synchronisation
export interface SyncProgressEvent {
  type:
    | 'started'
    | 'entity_started'
    | 'entity_completed'
    | 'entity_failed'
    | 'completed'
    | 'failed'
    | 'aborted';
  timestamp: Date;
  data: {
    totalEntities: number;
    completedEntities: number;
    currentEntity?: string;
    progress: number; // 0-100
    message?: string;
    error?: string;
    estimatedTimeRemaining?: number; // en secondes
  };
}

// Callback pour les événements de progression
export type SyncProgressCallback = (event: SyncProgressEvent) => void;
