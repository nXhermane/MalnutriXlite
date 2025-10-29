import { useContext } from 'react';
import { PediatricAppContext } from './PediatricAppContext';

/**
 * Hook pour accéder aux ports de synchronisation
 * Utilisé par le SyncProvider pour enregistrer les ports auprès du SyncService
 */
export const useSyncPorts = () => {
  const context = useContext(PediatricAppContext);
  if (!context) {
    throw new Error('useSyncPorts must be used within a PediatricAppProvider');
  }
  return context.syncPorts;
};
