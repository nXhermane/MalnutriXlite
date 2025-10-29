import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { ISyncPort } from '../../syncTypes';
import { FirebaseSyncTransaction } from './FirebaseSyncTransaction';

// Classe de base pour les sync ports Firebase avec généricité rigoureuse
export abstract class BaseFirebaseSyncPort<
  EntityType extends string,
  PersistenceDto extends object,
> implements ISyncPort<EntityType>
{
  abstract readonly entityType: EntityType;
  protected abstract collectionName: string;

  protected getUserDocRef(): FirebaseFirestoreTypes.DocumentReference {
    const user = auth().currentUser;
    if (!user) throw new Error('Utilisateur non authentifié');
    return firestore().collection('users').doc(user.uid);
  }

  protected getCollectionRef(): FirebaseFirestoreTypes.CollectionReference {
    return this.getUserDocRef().collection(this.collectionName);
  }

  async exists(entityId: string): Promise<boolean> {
    try {
      const doc = await this.getCollectionRef().doc(entityId).get();
      return doc.exists;
    } catch (error) {
      console.error(`Erreur vérification existence ${this.entityType}:`, error);
      return false;
    }
  }

  async getRawData(entityId: string): Promise<PersistenceDto | null> {
    try {
      const doc = await this.getCollectionRef().doc(entityId).get();
      return doc.exists ? (doc.data() as PersistenceDto) : null;
    } catch (error) {
      console.error(`Erreur récupération données ${this.entityType}:`, error);
      return null;
    }
  }

  async saveRaw(data: PersistenceDto): Promise<void> {
    try {
      console.log('\n Save Base Firebase Sync Port', data);
      const docRef = this.getCollectionRef().doc((data as any).id);
      await docRef.set(data);
    } catch (error) {
      console.error(`Erreur sauvegarde ${this.entityType}:`, error);
      throw error;
    }
  }

  async updateRaw(entityId: string, data: PersistenceDto): Promise<void> {
    try {
      console.log('\n \n Base Firebase Sync Port Update', data);
      const docRef = this.getCollectionRef().doc(entityId);
      await docRef.update(data);
    } catch (error) {
      console.error(`Erreur mise à jour ${this.entityType}:`, error);
      throw error;
    }
  }

  async deleteRaw(entityId: string): Promise<void> {
    try {
      const docRef = this.getCollectionRef().doc(entityId);
      await docRef.delete();
    } catch (error) {
      console.error(`Erreur suppression ${this.entityType}:`, error);
      throw error;
    }
  }

  async getAllRaw(): Promise<PersistenceDto[]> {
    try {
      const snapshot = await this.getCollectionRef().get();
      return snapshot.docs.map(doc => doc.data() as PersistenceDto);
    } catch (error) {
      console.error(`Erreur récupération tous ${this.entityType}:`, error);
      return [];
    }
  }

  async beginTransaction(): Promise<FirebaseSyncTransaction> {
    // Firebase utilise des batches pour les transactions
    const batch = firestore().batch();
    return new FirebaseSyncTransaction(batch);
  }
}
