import { SyncResult, SyncAction, ISyncPort } from '../syncTypes';
import { ActionQueue } from '../ActionQueue';
import { ConflictResolver } from './ConflictResolver';
import { objectsEqual } from '../../utils/objectComparison';

/**
 * Service principal de synchronisation
 * Gère l'orchestration PUSH/PULL avec gestion des conflits
 */
export class SyncService {
  private actionQueue: ActionQueue;
  private conflictResolver: ConflictResolver;
  private syncPorts: Map<
    string,
    { local: ISyncPort<any>; cloud: ISyncPort<any> }
  > = new Map();
  // Suivi des entités récemment poussées pour éviter le double traitement en PULL
  private recentlyPushedEntities = new Set<string>();

  constructor(actionQueue: ActionQueue, conflictResolver: ConflictResolver) {
    this.actionQueue = actionQueue;
    this.conflictResolver = conflictResolver;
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
            message: 'Sync ports not registered',
          });
          continue;
        }

        // Récupérer les actions en attente pour cette entité
        const pendingActions =
          await this.actionQueue.getPendingActions(entityType);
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

                  // 📝 ENREGISTRER L'ENTITÉ POUSSÉE pour éviter le retraitement en PULL
                  this.recentlyPushedEntities.add(
                    `${entityType}#${action.entityId}`
                  );

                  results.push({
                    entity: entityType,
                    status: 'success',
                    message: `${action.action} ${action.entityId}`,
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
                  message: `delete ${action.entityId}`,
                });
                break;
            }
          } catch (error) {
            results.push({
              entity: entityType,
              status: 'error',
              message: `Failed to ${action.action} ${action.entityId}`,
              error: error instanceof Error ? error.message : 'Unknown error',
            });
          }
        }
      } catch (error) {
        results.push({
          entity: entityType,
          status: 'error',
          message: 'Push operation failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return {
      success: results.every(r => r.status === 'success'),
      details: results,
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
            message: 'Sync ports not registered',
          });
          continue;
        }

        // Récupérer toutes les données du cloud
        const cloudData = await ports.cloud.getAllRaw();

        for (const cloudItem of cloudData) {
          try {
            // 🔍 VÉRIFIER SI CETTE ENTITÉ VIENT D'ÊTRE POUSSÉE (éviter double traitement)
            const entityKey = `${entityType}#${cloudItem.id}`;
            if (this.recentlyPushedEntities.has(entityKey)) {
              results.push({
                entity: entityType,
                status: 'success',
                message: `skipped (recently pushed) ${cloudItem.id}`,
              });
              continue; // Passer à l'entité suivante
            }

            // Vérifier si l'élément existe localement
            const existsLocally = await ports.local.exists(cloudItem.id);

            if (existsLocally) {
              // Récupérer les données locales pour comparaison
              const localItem = await ports.local.getRawData(cloudItem.id);
              if (localItem) {
                // Vérifier s'il y a un conflit réel
                const hasConflict = !objectsEqual(localItem, cloudItem);
                if (hasConflict) {
                  // 🎯 RÉSOUDRE LE CONFLIT
                  const conflictData = {
                    entityType,
                    entityId: cloudItem.id,
                    localData: localItem,
                    cloudData: cloudItem,
                    localTimestamp: localItem.updatedAt
                      ? new Date(localItem.updatedAt)
                      : undefined,
                    cloudTimestamp: cloudItem.updatedAt
                      ? new Date(cloudItem.updatedAt)
                      : undefined,
                  };

                  const resolution = this.conflictResolver.resolve(
                    conflictData,
                    'last_modified'
                  );

                  // ⚖️ AGIR SELON QUI A GAGNÉ
                  if (resolution.winner === 'cloud') {
                    // ✅ CLOUD GAGNE - faire l'update local
                    await ports.local.updateRaw(
                      cloudItem.id,
                      resolution.resolvedData
                    );
                    results.push({
                      entity: entityType,
                      status: 'success',
                      message: `conflict resolved: cloud wins - ${cloudItem.id}`,
                    });
                  } else {
                    // ✅ LOCAL GAGNE - NE PAS faire l'update
                    results.push({
                      entity: entityType,
                      status: 'success',
                      message: `conflict resolved: local wins - ${cloudItem.id}`,
                    });
                  }
                } else {
                  // ✅ DONNÉES IDENTIQUES - Ne rien faire
                  results.push({
                    entity: entityType,
                    status: 'success',
                    message: `no change ${cloudItem.id}`,
                  });
                }
              } else {
                // Erreur: élément existe mais pas récupérable
                results.push({
                  entity: entityType,
                  status: 'error',
                  message: `Local item exists but not retrievable: ${cloudItem.id}`,
                });
              }
            } else {
              // ✅ CRÉER LOCALEMENT - Nouvelle entité du cloud
              await ports.local.saveRaw(cloudItem);
              results.push({
                entity: entityType,
                status: 'success',
                message: `create ${cloudItem.id}`,
              });
            }
          } catch (error) {
            results.push({
              entity: entityType,
              status: 'error',
              message: `Failed to sync ${cloudItem.id}`,
              error: error instanceof Error ? error.message : 'Unknown error',
            });
          }
        }
      } catch (error) {
        results.push({
          entity: entityType,
          status: 'error',
          message: 'Pull operation failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return {
      success: results.every(r => r.status === 'success'),
      details: results,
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

    // 🧹 NETTOYER LE SUIVI APRÈS LA SYNC COMPLÈTE
    this.recentlyPushedEntities.clear();

    // Combiner les résultats
    return {
      success: pushResult.success && pullResult.success,
      details: [...pushResult.details, ...pullResult.details],
    };
  }

  /**
   * Synchronisation d'une entité spécifique
   */
  async syncEntity(entityType: string): Promise<SyncResult> {
    return this.sync([entityType]);
  }
}
