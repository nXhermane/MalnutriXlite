/**
 * Gestionnaire de conflits de synchronisation
 * Stratégies de résolution automatique et manuelle
 */

export type ConflictResolutionStrategy =
  | 'local_wins'      // Les données locales ont priorité
  | 'cloud_wins'      // Les données cloud ont priorité
  | 'last_modified'   // La version la plus récente gagne
  | 'manual';         // Résolution manuelle requise

export interface ConflictData {
  entityType: string;
  entityId: string;
  localData: any;
  cloudData: any;
  localTimestamp?: Date;
  cloudTimestamp?: Date;
}

export interface ConflictResolution {
  strategy: ConflictResolutionStrategy;
  resolvedData: any;
  explanation: string;
  winner: 'local' | 'cloud'; // Qui a gagné le conflit
}

/**
 * Résolveur de conflits automatique
 */
export class ConflictResolver {

  /**
   * Résout un conflit selon la stratégie spécifiée
   */
  resolve(conflict: ConflictData, strategy: ConflictResolutionStrategy = 'last_modified'): ConflictResolution {
    switch (strategy) {
      case 'local_wins':
        return {
          strategy,
          resolvedData: conflict.localData,
          explanation: 'Local data takes precedence',
          winner: 'local'
        };

      case 'cloud_wins':
        return {
          strategy,
          resolvedData: conflict.cloudData,
          explanation: 'Cloud data takes precedence',
          winner: 'cloud'
        };

      case 'last_modified':
        return this.resolveByTimestamp(conflict);

      case 'manual':
        throw new Error('Manual conflict resolution required');

      default:
        return this.resolveByTimestamp(conflict);
    }
  }

  /**
   * Résolution basée sur le timestamp le plus récent
   */
  private resolveByTimestamp(conflict: ConflictData): ConflictResolution {
    const localTime = conflict.localTimestamp?.getTime() || 0;
    const cloudTime = conflict.cloudTimestamp?.getTime() || 0;

    if (localTime > cloudTime) {
      return {
        strategy: 'last_modified',
        resolvedData: conflict.localData,
        explanation: `Local data is newer (${new Date(localTime).toISOString()})`,
        winner: 'local'
      };
    } else if (cloudTime > localTime) {
      return {
        strategy: 'last_modified',
        resolvedData: conflict.cloudData,
        explanation: `Cloud data is newer (${new Date(cloudTime).toISOString()})`,
        winner: 'cloud'
      };
    } else {
      // Même timestamp, local gagne par défaut
      return {
        strategy: 'last_modified',
        resolvedData: conflict.localData,
        explanation: 'Same timestamp, local data takes precedence',
        winner: 'local'
      };
    }
  }

  /**
   * Détecte si un conflit existe entre les données locales et cloud
   */
  hasConflict(localData: any, cloudData: any): boolean {
    // Comparaison basique : vérifie si les données sont différentes
    return JSON.stringify(localData) !== JSON.stringify(cloudData);
  }

  /**
   * Fusion intelligente des données (pour usage futur)
   */
  mergeData(localData: any, cloudData: any): any {
    // Implémentation basique : retourne les données locales
    // Peut être étendu pour une fusion intelligente
    return localData;
  }
}
