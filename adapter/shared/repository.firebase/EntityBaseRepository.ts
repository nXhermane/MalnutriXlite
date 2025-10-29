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
} from '@shared';
import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import {
  FirebaseRepositoryException,
  FirebaseNotFoundError,
} from './firebase.repository.errors';

export abstract class FirebaseEntityBaseRepository<
  DomainEntity extends Entity<EntityPropsBaseType>,
  PersistenceModel extends object,
  PersistenceRecord extends object = PersistenceModel,
> implements Repository<DomainEntity>
{
  protected readonly db = firestore();
  protected readonly auth = auth();

  constructor(
    protected readonly collectionName: string,
    protected readonly mapper: InfrastructureMapper<
      DomainEntity,
      PersistenceModel,
      PersistenceRecord
    >,
    protected readonly eventBus: IEventBus | null = null
  ) {}

  /**
   * Obtient la référence du document utilisateur dans Firestore
   * Utilise automatiquement l'UID de l'utilisateur connecté via Firebase Auth
   */
  protected getUserDocRef(): FirebaseFirestoreTypes.DocumentReference {
    const user = this.auth.currentUser;
    if (!user) {
      throw new Error('Utilisateur non authentifié');
    }
    return this.db.collection('users').doc(user.uid);
  }

  /**
   * Obtient la référence d'une collection utilisateur
   */
  protected getUserCollectionRef(): FirebaseFirestoreTypes.CollectionReference {
    const userDocRef = this.getUserDocRef();
    return userDocRef.collection(this.collectionName);
  }

  /**
   * Obtient la référence d'un document dans la collection utilisateur
   * @param docId ID du document
   */
  protected getUserDocumentRef(
    docId: string
  ): FirebaseFirestoreTypes.DocumentReference {
    const collectionRef = this.getUserCollectionRef();
    return collectionRef.doc(docId);
  }

  async save(entity: DomainEntity): Promise<void> {
    try {
      const persistenceType = this.mapper.toPersistence(entity);
      const docRef = this.getUserDocumentRef(entity.id.toString());

      // Vérifier si le document existe
      const docSnapshot = await docRef.get();
      const exist = docSnapshot.exists;

      if (!exist) {
        await docRef.set(persistenceType);
      } else {
        await docRef.update(persistenceType);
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
      const docSnapshot = await docRef.get();

      if (!docSnapshot.exists) {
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
      const querySnapshot = await collectionRef.get();

      return querySnapshot.docs.map((doc: any) =>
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
      await docRef.delete();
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
      const docSnapshot = await docRef.get();
      return docSnapshot.exists;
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
