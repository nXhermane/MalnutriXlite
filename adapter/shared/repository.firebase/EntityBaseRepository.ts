import {
  AggregateID,
  AggregateRoot,
  Entity,
  EntityPropsBaseType,
  EventHandlerExecutionFailed,
  IEventBus,
  InfraMapToDomainError,
  InfrastructureMapper,
  Repository,
} from "@shared";
import { getApp } from '@react-native-firebase/app';
import {
  initializeFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getFirestore,
} from '@react-native-firebase/firestore';
import { getAuth } from '@react-native-firebase/auth';
import type { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import {
  FirebaseRepositoryException,
  FirebaseNotFoundError,
} from "./firebase.repository.errors";

export abstract class FirebaseEntityBaseRepository<
  DomainEntity extends Entity<EntityPropsBaseType>,
  PersistenceModel extends object,
  PersistenceRecord extends object = PersistenceModel,
> implements Repository<DomainEntity> {
  protected readonly db; 

  protected readonly auth; 

  constructor(
    protected readonly collectionName: string,
    protected readonly mapper: InfrastructureMapper<
      DomainEntity,
      PersistenceModel,
      PersistenceRecord
    >,
    protected readonly eventBus: IEventBus | null = null
  ) {
    this.db = getFirestore(getApp());
    this.auth = getAuth(getApp());
    this.db.settings({
      cacheSizeBytes: 1048576 * 100,
      persistence: true ,
      ignoreUndefinedProperties: true 
    })
  }

  /**
   * Obtient la référence du document utilisateur dans Firestore
   * Utilise automatiquement l'UID de l'utilisateur connecté via Firebase Auth
   */
  protected getUserDocRef(): FirebaseFirestoreTypes.DocumentReference {
    const user = this.auth.currentUser;
    if (!user) {
      throw new Error('Utilisateur non authentifié');
    }
    return doc(this.db, 'users', user.uid);
  }

  /**
   * Obtient la référence d'une collection utilisateur
   */
  protected getUserCollectionRef(): FirebaseFirestoreTypes.CollectionReference {
    const userDocRef = this.getUserDocRef();
    return collection(userDocRef, this.collectionName);
  }

  /**
   * Obtient la référence d'un document dans la collection utilisateur
   * @param docId ID du document
   */
  protected getUserDocumentRef(docId: string): FirebaseFirestoreTypes.DocumentReference {
    const collectionRef = this.getUserCollectionRef();
    return doc(collectionRef, docId);
  }

  async save(entity: DomainEntity): Promise<void> {
    try {
      const persistenceType = this.mapper.toPersistence(entity);
      const docRef = this.getUserDocumentRef(entity.id.toString());

      // Vérifier si le document existe
      const docSnapshot = await getDoc(docRef);
      const exist = docSnapshot.exists();

      if (!exist) {
        await setDoc(docRef, persistenceType);
      } else {
        await updateDoc(docRef, persistenceType);
      }

      // Dispatch des événements domaine si c'est un AggregateRoot
      if (entity instanceof AggregateRoot && this.eventBus) {
        const domainEvents = entity.getDomainEvents();
        if (domainEvents.length === 0) return;
        await Promise.all(
          domainEvents.map(event =>
            this.eventBus?.publishAndDispatchImmediate(event)
          )
        );
      }
    } catch (e: unknown) {
      console.error(e);
      if (e instanceof EventHandlerExecutionFailed) throw e;
      throw new FirebaseRepositoryException(
        `[${entity.constructor.name}]: Repository saving internal Error`,
        e as Error,
        {}
      );
    }
  }

  async getById(id: AggregateID): Promise<DomainEntity> {
    try {
      const docRef = this.getUserDocumentRef(id.toString());
      const docSnapshot = await getDoc(docRef);

      if (!docSnapshot.exists()) {
        throw new FirebaseNotFoundError(`Entity with id [${id}] not found.`);
      }

      const entity = this.mapper.toDomain(
        docSnapshot.data() as PersistenceModel
      );
      return entity;
    } catch (e: unknown) {
      if (
        e instanceof InfraMapToDomainError ||
        e instanceof FirebaseNotFoundError
      ) {
        throw e;
      } else {
        throw new FirebaseRepositoryException(
          `[${id}]: Repository getting internal error`,
          e as Error
        );
      }
    }
  }

  async getAll(): Promise<DomainEntity[]> {
    try {
      const collectionRef = this.getUserCollectionRef();
      const querySnapshot = await getDocs(collectionRef);

      return querySnapshot.docs.map((doc:any) =>
        this.mapper.toDomain(doc.data() as PersistenceModel)
      );
    } catch (e: unknown) {
      console.error(e);
      throw new FirebaseRepositoryException(
        `Repository getting all internal error`,
        e as Error
      );
    }
  }

  async delete(id: AggregateID): Promise<void> {
    try {
      const docRef = this.getUserDocumentRef(id.toString());
      await deleteDoc(docRef);
    } catch (e: unknown) {
      throw new FirebaseRepositoryException(
        `[${id}]: Repository deleting internal error`,
        e as Error,
        { id }
      );
    }
  }

  async remove(entity: DomainEntity) {
    try {
      await this.delete(entity.id);
      await this.dispatchEventIfItAggregateRoot(entity);
    } catch (e: unknown) {
      if (
        e instanceof EventHandlerExecutionFailed ||
        e instanceof FirebaseRepositoryException
      )
        throw e;
      throw new FirebaseRepositoryException(
        `[${entity.constructor.name}]: Repository Removing internal Error`,
        e as Error
      );
    }
  }

  protected async _exist(entityId: AggregateID): Promise<boolean> {
    try {
      const docRef = this.getUserDocumentRef(entityId.toString());
      const docSnapshot = await getDoc(docRef);
      return docSnapshot.exists();
    } catch (e: unknown) {
      return false;
    }
  }

  protected async dispatchEventIfItAggregateRoot(entity: DomainEntity) {
    if (entity instanceof AggregateRoot && this.eventBus) {
      const domainEvents = entity.getDomainEvents();
      if (domainEvents.length === 0) return;
      await Promise.all(
        domainEvents.map(event =>
          this.eventBus?.publishAndDispatchImmediate(event)
        )
      );
    }
  }
}
