import { SyncResult, SyncAction, ISyncPort } from '../syncTypes';
import { ActionQueue } from '../ActionQueue';

/**
 * Service principal de synchronisation
 * Gère l'orchestration PUSH/PULL avec gestion des conflits
 */
export class SyncService {
  private actionQueue: ActionQueue;
  private syncPorts: Map<string, { local: ISyncPort<any>, cloud: ISyncPort<any> }> = new Map();

  constructor(actionQueue: ActionQueue) {
    this.actionQueue = actionQueue;
  }

  /**
   * Enregistre un couple de ports sync pour une entité
   */
  registerSyncPorts<T extends string>(
    entityType: T,
    localPort: ISyncPort<T>,
    cloudPort: ISyncPort<T>
  ): void {
    this.syncPorts.set(entityType, { local: localPort, cloud: cloudPort });
  }

  /**
   * Synchronisation PUSH : Local → Cloud
   * Envoie les changements locaux vers le cloud
   */
  async push(entityTypes?: string[]): Promise<SyncResult> {
    const results: SyncResult['details'] = [];
    const targetEntities = entityTypes || Array.from(this.syncPorts.keys());

    for (const entityType of targetEntities) {
      try {
        const ports = this.syncPorts.get(entityType);
        if (!ports) {
          results.push({
            entity: entityType,
            status: 'error',
            message: 'Sync ports not registered'
          });
          continue;
        }

        // Récupérer les actions en attente pour cette entité
        const pendingActions = await this.actionQueue.getPendingActions(entityType);
       console.log(pendingActions,entityType)
        for (const action of pendingActions) {
          try {
            switch (action.action) {
              case 'CREATE':
              case 'UPDATE':
                // Récupérer les données locales et les envoyer au cloud
                const localData = await ports.local.getRawData(action.entityId);
                if (localData) {
                  await ports.cloud.saveRaw(localData);
                  await this.actionQueue.markActionProcessed(action.id);
                  results.push({
                    entity: entityType,
                    status: 'success',
                    message: `${action.action} ${action.entityId}`
                  });
                }
                break;

              case 'DELETE':
                // Supprimer du cloud
                await ports.cloud.deleteRaw(action.entityId);
                await this.actionQueue.markActionProcessed(action.id);
                results.push({
                  entity: entityType,
                  status: 'success',
                  message: `delete ${action.entityId}`
                });
                break;
            }
          } catch (error) {
            results.push({
              entity: entityType,
              status: 'error',
              message: `Failed to ${action.action} ${action.entityId}`,
              error: error instanceof Error ? error.message : 'Unknown error'
            });
          }
        }
      } catch (error) {
        results.push({
          entity: entityType,
          status: 'error',
          message: 'Push operation failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return {
      success: results.every(r => r.status === 'success'),
      details: results
    };
  }

  /**
   * Synchronisation PULL : Cloud → Local
   * Récupère les changements du cloud vers le local
   */
  async pull(entityTypes?: string[]): Promise<SyncResult> {
    const results: SyncResult['details'] = [];
    const targetEntities = entityTypes || Array.from(this.syncPorts.keys());

    for (const entityType of targetEntities) {
      try {
        const ports = this.syncPorts.get(entityType);
        if (!ports) {
          results.push({
            entity: entityType,
            status: 'error',
            message: 'Sync ports not registered'
          });
          continue;
        }

        // Récupérer toutes les données du cloud
        const cloudData = await ports.cloud.getAllRaw();

        for (const item of cloudData) {
          try {
            // Vérifier si l'élément existe localement
            const existsLocally = await ports.local.exists(item.id);

            if (existsLocally) {
              // Mettre à jour localement (avec gestion de conflits basique)
              await ports.local.updateRaw(item.id, item);
              results.push({
                entity: entityType,
                status: 'success',
                message: `update ${item.id}`
              });
            } else {
              // Créer localement
              await ports.local.saveRaw(item);
              results.push({
                entity: entityType,
                status: 'success',
                message: `create ${item.id}`
              });
            }
          } catch (error) {
            results.push({
              entity: entityType,
              status: 'error',
              message: `Failed to sync ${item.id}`,
              error: error instanceof Error ? error.message : 'Unknown error'
            });
          }
        }
      } catch (error) {
        results.push({
          entity: entityType,
          status: 'error',
          message: 'Pull operation failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return {
      success: results.every(r => r.status === 'success'),
      details: results
    };
  }

  /**
   * Synchronisation complète bidirectionnelle
   * PUSH puis PULL
   */
  async sync(entityTypes?: string[]): Promise<SyncResult> {
    // PUSH d'abord
    const pushResult = await this.push(entityTypes);

    // PULL ensuite
    const pullResult = await this.pull(entityTypes);

    // Combiner les résultats
    return {
      success: pushResult.success && pullResult.success,
      details: [...pushResult.details, ...pullResult.details]
    };
  }

  /**
   * Synchronisation d'une entité spécifique
   */
  async syncEntity(entityType: string): Promise<SyncResult> {
    return this.sync([entityType]);
  }
}
