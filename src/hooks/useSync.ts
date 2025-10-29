import { useState, useEffect, useCallback } from 'react';
import { SyncResult, SyncProgressEvent } from '../../adapter/shared/sync';
import { useSyncContext } from '../context/SyncContext';

export interface UseSyncReturn {
  // État de synchronisation
  isSyncing: boolean;
  progress: number;
  currentEntity: string | undefined;
  message: string | undefined;
  lastSyncResult: SyncResult | null;

  // Statistiques
  pendingActionsCount: number;
  lastSyncTime: Date | null;

  // Actions
  syncAll: () => Promise<SyncResult>;
  syncEntity: (entityType: string) => Promise<SyncResult>;
  abort: () => void;
}

/**
 * Hook React pour gérer la synchronisation
 * Fournit l'état temps réel et les contrôles de synchronisation
 */
export function useSync(): UseSyncReturn {
  const { orchestrator, isInitialized } = useSyncContext();

  // État local
  const [isSyncing, setIsSyncing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentEntity, setCurrentEntity] = useState<string>();
  const [message, setMessage] = useState<string>();
  const [lastSyncResult, setLastSyncResult] = useState<SyncResult | null>(null);
  const [pendingActionsCount, setPendingActionsCount] = useState(0);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  // Callback de progression
  const handleProgress = useCallback((event: SyncProgressEvent) => {
    setProgress(event.data.progress);
    setCurrentEntity(event.data.currentEntity);
    setMessage(event.data.message);

    switch (event.type) {
      case 'started':
        setIsSyncing(true);
        setLastSyncResult(null);
        break;
      case 'completed':
      case 'failed':
        setIsSyncing(false);
        setLastSyncTime(new Date());
        // Mise à jour du nombre d'actions en attente pourrait être faite ici
        break;
      case 'aborted':
        setIsSyncing(false);
        break;
    }
  }, []);

  // Configuration du callback de progression
  useEffect(() => {
    if (orchestrator && isInitialized) {
      orchestrator.setProgressCallback(handleProgress);
    }
  }, [orchestrator, isInitialized, handleProgress]);

  // Synchronisation complète
  const syncAll = useCallback(async (): Promise<SyncResult> => {
    if (!orchestrator) {
      throw new Error('Sync orchestrator not initialized');
    }

    try {
      const result = await orchestrator.syncAll();
      setLastSyncResult(result);
      return result;
    } catch (error) {
      const errorResult: SyncResult = {
        success: false,
        details: [
          {
            entity: 'all',
            status: 'error',
            error:
              error instanceof Error ? error.message : 'Unknown sync error',
          },
        ],
      };
      setLastSyncResult(errorResult);
      throw error;
    }
  }, [orchestrator]);

  // Synchronisation d'une entité spécifique
  const syncEntity = useCallback(
    async (entityType: string): Promise<SyncResult> => {
      if (!orchestrator) {
        throw new Error('Sync orchestrator not initialized');
      }

      try {
        const result = await orchestrator.syncEntity(entityType);
        setLastSyncResult(result);
        return result;
      } catch (error) {
        const errorResult: SyncResult = {
          success: false,
          details: [
            {
              entity: entityType,
              status: 'error',
              error:
                error instanceof Error ? error.message : 'Unknown sync error',
            },
          ],
        };
        setLastSyncResult(errorResult);
        throw error;
      }
    },
    [orchestrator]
  );

  // Annulation de la synchronisation
  const abort = useCallback(() => {
    if (orchestrator) {
      orchestrator.abort();
    }
  }, [orchestrator]);

  return {
    // État
    isSyncing,
    progress,
    currentEntity,
    message,
    lastSyncResult,

    // Statistiques
    pendingActionsCount, // TODO: Implémenter la récupération du nombre d'actions
    lastSyncTime,

    // Actions
    syncAll,
    syncEntity,
    abort,
  };
}
