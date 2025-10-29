import { SQLiteDatabase } from 'expo-sqlite';
import { drizzle, ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { eq } from 'drizzle-orm';
import { actionQueues } from '../../db/actionQueues';
import { IQueueStorage, ActionItem } from './types';

export class QueueStorageSQLite implements IQueueStorage {
  protected readonly db: ExpoSQLiteDatabase;

  constructor(expo: SQLiteDatabase) {
    this.db = drizzle(expo);
  }

  async save(action: ActionItem): Promise<void> {
    await this.db.insert(actionQueues).values({
      id: action.id,
      entityType: action.entityType,
      entityId: action.entityId,
      action: action.action,
      data: action.data,
      version: action.version,
      timestamp: action.timestamp.toISOString(),
    });
  }

  async getByEntityType(entityType: string): Promise<ActionItem[]> {
    const results = await this.db
      .select()
      .from(actionQueues)
      .where(eq(actionQueues.entityType, entityType));

    return results.map(row => ({
      id: row.id,
      entityType: row.entityType,
      entityId: row.entityId,
      action: row.action as ActionItem['action'],
      data: row.data,
      version: row.version,
      timestamp: new Date(row.timestamp),
    }));
  }

  async getAll(): Promise<ActionItem[]> {
    const results = await this.db
      .select()
      .from(actionQueues)
      .orderBy(actionQueues.timestamp);

    return results.map(row => ({
      id: row.id,
      entityType: row.entityType,
      entityId: row.entityId,
      action: row.action as ActionItem['action'],
      data: row.data,
      version: row.version,
      timestamp: new Date(row.timestamp),
    }));
  }

  async delete(actionId: string): Promise<void> {
    await this.db.delete(actionQueues).where(eq(actionQueues.id, actionId));
  }

  async consolidate(entityId: string, newAction: ActionItem): Promise<void> {
    // Récupérer les actions existantes pour cette entité
    const existingActions = await this.db
      .select()
      .from(actionQueues)
      .where(eq(actionQueues.entityId, entityId));

    if (existingActions.length === 0) {
      // Première action, l'ajouter
      await this.save(newAction);
      return;
    }

    const lastAction = existingActions[existingActions.length - 1];

    // Logique de consolidation
    if (lastAction.action === 'CREATE' && newAction.action === 'UPDATE') {
      // Remplacer CREATE par UPDATE (garder la dernière version)
      await this.db
        .update(actionQueues)
        .set({
          action: 'CREATE', // On garde CREATE mais avec les nouvelles données
          data: newAction.data,
          version: newAction.version,
          timestamp: newAction.timestamp.toISOString(),
        })
        .where(eq(actionQueues.id, lastAction.id));
    } else if (
      lastAction.action === 'CREATE' &&
      newAction.action === 'DELETE'
    ) {
      // Supprimer toute la séquence (entité jamais créée)
      await this.db
        .delete(actionQueues)
        .where(eq(actionQueues.entityId, entityId));
    } else if (
      lastAction.action === 'UPDATE' &&
      newAction.action === 'UPDATE'
    ) {
      // Remplacer l'ancien UPDATE par le nouveau
      await this.db
        .update(actionQueues)
        .set({
          data: newAction.data,
          version: newAction.version,
          timestamp: newAction.timestamp.toISOString(),
        })
        .where(eq(actionQueues.id, lastAction.id));
    } else if (
      lastAction.action === 'UPDATE' &&
      newAction.action === 'DELETE'
    ) {
      // Garder seulement le DELETE
      await this.db
        .update(actionQueues)
        .set({
          action: 'DELETE',
          data: newAction.data,
          version: newAction.version,
          timestamp: newAction.timestamp.toISOString(),
        })
        .where(eq(actionQueues.id, lastAction.id));
    } else {
      // Actions incompatibles, ajouter la nouvelle
      await this.save(newAction);
    }
  }
}
