import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { ISyncTransaction } from '../../syncTypes';

export class FirebaseSyncTransaction implements ISyncTransaction {
  constructor(private batch: FirebaseFirestoreTypes.WriteBatch) {}

  async commit(): Promise<void> {
    await this.batch.commit();
  }

  async rollback(): Promise<void> {
    // Firebase batch n'a pas de rollback explicite
    // On pourrait implémenter une logique de compensation
  }
}
