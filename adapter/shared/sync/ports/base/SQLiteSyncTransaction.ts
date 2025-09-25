import { ISyncTransaction } from '../../syncTypes';

export class SQLiteSyncTransaction implements ISyncTransaction {
  constructor(private db: any) {} // Type à affiner selon les besoins

  async commit(): Promise<void> {
    // SQLite gère automatiquement les transactions
  }

  async rollback(): Promise<void> {
    // Implémentation du rollback si nécessaire
  }
}
