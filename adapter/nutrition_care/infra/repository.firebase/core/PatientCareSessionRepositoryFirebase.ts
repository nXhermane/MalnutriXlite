import {
  DailyCareJournal,
  DailyCareJournalRepository,
  PatientCareSession,
  PatientCareSessionRepository,
  PatientCurrentState,
  PatientCurrentStateRepository,
} from '@core/nutrition_care';
import {
  AggregateID,
  EventHandlerExecutionFailed,
  IEventBus,
  InfraMapToDomainError,
  InfrastructureMapper,
} from '@shared';
import {
  RepositoryException,
  RepositoryNotFoundError,
} from '../../../../shared/repository.expo/expo.repository.errors';
import { FirebaseEntityBaseRepository } from '../../../../shared/repository.firebase';
import {
  DailyJournalPersistenceDto,
  PatientCareSessionPersistenceDto,
  PatientCurrentStatePersistenceDto,
} from '../../dtos';

export interface PatientCareSessionRepoParams {
  currentStateRepo: PatientCurrentStateRepository;
  dailyJournalRepo: DailyCareJournalRepository;
}
export interface PatientCareSessionMapperParams {
  currentStateMapper: InfrastructureMapper<
    PatientCurrentState,
    PatientCurrentStatePersistenceDto
  >;
  dailyJournalMapper: InfrastructureMapper<
    DailyCareJournal,
    DailyJournalPersistenceDto
  >;
}

export class PatientCareSessionRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    PatientCareSession,
    PatientCareSessionPersistenceDto
  >
  implements PatientCareSessionRepository
{
  constructor(
    mapper: InfrastructureMapper<
      PatientCareSession,
      PatientCareSessionPersistenceDto
    >,
    eventBus: IEventBus | null = null,
    private repos: PatientCareSessionRepoParams,
    private mappers: PatientCareSessionMapperParams
  ) {
    super('patientCareSessions', mapper, eventBus);
  }

  override async save(entity: PatientCareSession): Promise<void> {
    try {
      // Save related entities first (works offline)
      await this.repos.currentStateRepo.save(entity.getProps().currentState);

      // Save all daily journals including current journal
      const allJournals = [
        ...entity.getProps().dailyJournals,
        ...(entity.getCurrentJournal()
          ? [entity.getCurrentJournal() as DailyCareJournal]
          : []),
      ];

      await Promise.all(
        allJournals.map(dailyJournal =>
          this.repos.dailyJournalRepo.save(dailyJournal)
        )
      );

      // Then save the main entity
      await super.save(entity);
    } catch (e: unknown) {
      if (e instanceof EventHandlerExecutionFailed) throw e;
      throw new RepositoryException(
        `[${entity.constructor.name}]: Repository saving internal Error`,
        e as Error,
        {}
      );
    }
  }

  override async getById(id: AggregateID): Promise<PatientCareSession> {
    throw new Error('Not Usable');
  }

  override async getAll(): Promise<PatientCareSession[]> {
    throw new Error('Not Usable');
  }

  async getByIdOrPatientId(
    sessionIdOrPatientId: AggregateID
  ): Promise<PatientCareSession> {
    try {
      const collectionRef = this.getUserCollectionRef();

      // Recherche par ID exact
      const docSnapshot = await collectionRef
        .doc(sessionIdOrPatientId.toString())
        .get();

      let entityRecord: PatientCareSessionPersistenceDto | null = null;

      if (docSnapshot.exists) {
        entityRecord = docSnapshot.data() as PatientCareSessionPersistenceDto;
      } else {
        // Recherche par patientId
        const patientQuery = await collectionRef
          .where('patientId', '==', sessionIdOrPatientId.toString())
          .limit(1)
          .get();

        if (!patientQuery.empty) {
          const doc = patientQuery.docs[0];
          entityRecord = doc.data() as PatientCareSessionPersistenceDto;
        }
      }

      if (!entityRecord) {
        throw new RepositoryNotFoundError(
          `Entity with id [${sessionIdOrPatientId}] not found.`
        );
      }

      const entityPersistenceType = await this.toDomain({
        ...entityRecord,
        currentDailyJournal: (entityRecord as any).currentDailyJournal,
        dailyJournals: (entityRecord as any).dailyJournals || [],
        currentState: (entityRecord as any).currentState,
      });

      return this.mapper.toDomain(entityPersistenceType);
    } catch (e: unknown) {
      if (
        e instanceof InfraMapToDomainError ||
        e instanceof RepositoryNotFoundError
      ) {
        throw e;
      } else {
        throw new RepositoryException(
          `[${sessionIdOrPatientId}]: Repository getting internal error`,
          e as Error
        );
      }
    }
  }

  async remove(entity: PatientCareSession): Promise<void> {
    return super.remove(entity);
  }

  private async toDomain(
    record: PatientCareSessionPersistenceDto & {
      currentDailyJournal?: string;
      dailyJournals: { id: string; date: string }[];
      currentState: string;
    }
  ): Promise<PatientCareSessionPersistenceDto> {
    const currentState = await this.repos.currentStateRepo.getById(
      record.currentState
    );

    const dailyJournals = await Promise.all(
      record.dailyJournals.map(value =>
        this.repos.dailyJournalRepo.getById(value.id)
      )
    );

    const currentDailyJournal = record.currentDailyJournal
      ? await this.repos.dailyJournalRepo.getById(record.currentDailyJournal)
      : undefined;

    return {
      ...record,
      currentState: this.mappers.currentStateMapper.toPersistence(currentState),
      dailyJournals: dailyJournals.map(dailyJournal =>
        this.mappers.dailyJournalMapper.toPersistence(dailyJournal)
      ),
      currentDailyJournal: currentDailyJournal
        ? this.mappers.dailyJournalMapper.toPersistence(
            currentDailyJournal as DailyCareJournal
          )
        : undefined,
    };
  }
}
