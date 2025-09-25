import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { SyncOrchestrator, SyncService, ActionQueue, QueueStorageSQLite } from '../../adapter/shared/sync';
import { useDatabase } from './DatabaseContext';

export interface SyncContextType {
  orchestrator: SyncOrchestrator | null;
  isInitialized: boolean;
}

const SyncContext = createContext<SyncContextType>({
  orchestrator: null,
  isInitialized: false,
});

export interface SyncProviderProps {
  children: ReactNode;
}

export const SyncProvider: React.FC<SyncProviderProps> = ({ children }) => {
  const { db, dbOpened } = useDatabase();
  const [orchestrator, setOrchestrator] = useState<SyncOrchestrator | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (dbOpened && db && !isInitialized) {
      try {
        // Créer l'ActionQueue avec le storage SQLite
        const queueStorage = new QueueStorageSQLite(db);
        const actionQueue = ActionQueue.getInstance(queueStorage);

        // Créer le service de synchronisation avec l'ActionQueue
        const syncService = new SyncService(actionQueue);

        // Créer l'orchestrateur
        const syncOrchestrator = new SyncOrchestrator(syncService);

        setOrchestrator(syncOrchestrator);
        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize sync orchestrator:', error);
      }
    }
  }, [dbOpened, db, isInitialized]);

  return (
    <SyncContext.Provider value={{ orchestrator, isInitialized }}>
      {children}
    </SyncContext.Provider>
  );
};

export const useSyncContext = () => {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSyncContext must be used within a SyncProvider');
  }
  return context;
};
