import { SQLiteDatabase } from "expo-sqlite";
import { drizzle, ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { eq } from "drizzle-orm";
import { SQLiteTable } from "drizzle-orm/sqlite-core";
import { ISyncPort } from '../../syncTypes';
import { SQLiteSyncTransaction } from './SQLiteSyncTransaction';
import { BaseTableFields } from "@/adapter/shared/repository.expo";



// Classe de base pour les sync ports SQLite avec généricité rigoureuse
export abstract class BaseSQLiteSyncPort<
  EntityType extends string,
  PersistenceDto extends object,
  Table extends SQLiteTable & BaseTableFields
> implements ISyncPort<EntityType> {

  abstract readonly entityType: EntityType;
  protected readonly db: ExpoSQLiteDatabase;

  constructor(
    expo: SQLiteDatabase,
    protected table: Table
  ) {
    this.db = drizzle(expo);
  }

  async exists(entityId: string): Promise<boolean> {
    try {
      const result = await this.db
        .select()
        .from(this.table)
        .where(eq(this.table.id, entityId))
        .get();
      return !!result;
    } catch (error) {
      console.error(`Erreur vérification existence ${this.entityType}:`, error);
      return false;
    }
  }

  async getRawData(entityId: string): Promise<PersistenceDto | null> {
    try {
      const result = await this.db
        .select()
        .from(this.table)
        .where(eq(this.table.id, entityId))
        .get();
      return result as PersistenceDto || null;
    } catch (error) {
      console.error(`Erreur récupération données ${this.entityType}:`, error);
      return null;
    }
  }

  async saveRaw(data: PersistenceDto): Promise<void> {
    try {
      await this.db.insert(this.table).values(data);
    } catch (error) {
      console.error(`Erreur sauvegarde ${this.entityType}:`, error);
      throw error;
    }
  }

  async updateRaw(entityId: string, data: PersistenceDto): Promise<void> {
    try {
      console.log("\n Base Local Update",data)
      await this.db
        .update(this.table)
        .set(data)
        .where(eq(this.table.id, entityId));
    } catch (error) {
      console.error(`Erreur mise à jour ${this.entityType}:`, error);
      throw error;
    }
  }

  async deleteRaw(entityId: string): Promise<void> {
    try {
      await this.db
        .delete(this.table)
        .where(eq(this.table.id, entityId));
    } catch (error) {
      console.error(`Erreur suppression ${this.entityType}:`, error);
      throw error;
    }
  }

  async getAllRaw(): Promise<PersistenceDto[]> {
    try {
      const results = await this.db
        .select()
        .from(this.table)
        .all();
      return results as PersistenceDto[];
    } catch (error) {
      console.error(`Erreur récupération tous ${this.entityType}:`, error);
      return [];
    }
  }

  async beginTransaction(): Promise<SQLiteSyncTransaction> {
    // Pour SQLite, on pourrait utiliser des transactions explicites
    // Pour l'instant, on retourne une transaction simple
    return new SQLiteSyncTransaction(this.db);
  }
}
