import { IQueueStorage, ActionItem, ActionType } from "./types";

export class ActionQueue {
  private static instance: ActionQueue;

  static getInstance(storage: IQueueStorage): ActionQueue {
    if (!ActionQueue.instance) {
      ActionQueue.instance = new ActionQueue(storage);
    }
    return ActionQueue.instance;
  }

  private constructor(private storage: IQueueStorage) {}

  /**
   * Enregistre une nouvelle action dans la queue
   * Utilise la consolidation automatique pour éviter les actions redondantes
   */
  async recordAction(
    entityType: string,
    entityId: string,
    action: ActionType,
    data: any, // PersistenceDTO
    version: number = 1
  ): Promise<void> {
    const actionItem: ActionItem = {
      id: `${entityType}_${entityId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      entityType,
      entityId,
      action,
      data: JSON.stringify(data),
      version,
      timestamp: new Date(),
    };
    console.log(actionItem)
    // Utiliser la consolidation du storage
    await this.storage.consolidate(entityId, actionItem);
  }

  /**
   * Récupère toutes les actions en attente pour un type d'entité
   */
  async getPendingActions(entityType: string): Promise<ActionItem[]> {
    return this.storage.getByEntityType(entityType);
  }

  /**
   * Marque une action comme traitée (suppression)
   */
  async markActionProcessed(actionId: string): Promise<void> {
    await this.storage.delete(actionId);
  }

  /**
   * Vide complètement la queue pour un type d'entité
   */
  async clearEntityActions(entityType: string): Promise<void> {
    const actions = await this.getPendingActions(entityType);
    await Promise.all(
      actions.map(action => this.markActionProcessed(action.id))
    );
  }

  /**
   * Récupère toutes les actions en attente (tous types d'entités)
   */
  async getAllPendingActions(): Promise<ActionItem[]> {
    return this.storage.getAll();
  }

  /**
   * Récupère le nombre d'actions en attente pour une entité
   */
  async getPendingCount(entityType: string): Promise<number> {
    const actions = await this.getPendingActions(entityType);
    return actions.length;
  }

  /**
   * Marque plusieurs actions comme traitées
   */
  async markActionsProcessed(actionIds: string[]): Promise<void> {
    await Promise.all(
      actionIds.map(id => this.markActionProcessed(id))
    );
  }
}
