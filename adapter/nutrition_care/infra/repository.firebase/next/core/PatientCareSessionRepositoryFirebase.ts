import {
  PatientCareSession,
  PatientCareSessionRepository,
  CarePhase,
  DailyCareRecord,
  Message,
} from '@core/nutrition_care/domain/next/core';
import {
  AggregateID,
  IEventBus,
  InfraMapToDomainError,
  InfrastructureMapper,
  Repository,
} from '@shared';
import {
  RepositoryException,
  RepositoryNotFoundError,
} from '../../../../../shared/repository.expo/expo.repository.errors';
import { FirebaseEntityBaseRepository } from '../../../../../shared/repository.firebase';
import {
  PatientCareSessionAggregatePersistenceDto,
  PatientCareSessionAggregatePersistenceRecordDto,
} from '../../../dtos/next/core';

export class PatientCareSessionRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    PatientCareSession,
    PatientCareSessionAggregatePersistenceDto,
    PatientCareSessionAggregatePersistenceRecordDto
  >
  implements PatientCareSessionRepository
{
  constructor(
    mapper: InfrastructureMapper<
      PatientCareSession,
      PatientCareSessionAggregatePersistenceDto,
      PatientCareSessionAggregatePersistenceRecordDto
    >,
    eventBus: IEventBus | null = null,
    private carePhaseRepository: Repository<CarePhase>,
    private dailyCareRecordRepository: Repository<DailyCareRecord>,
    private messageRepository: Repository<Message>
  ) {
    super('patientCareSessionAggregates', mapper, eventBus);
  }

  async exist(id: AggregateID): Promise<boolean> {
    return this._exist(id);
  }

  async getByIdOrPatientId(
    patientIdOrId: AggregateID
  ): Promise<PatientCareSession> {
    try {
      const collectionRef = this.getUserCollectionRef();

      // Recherche par ID exact
      const docSnapshot = await collectionRef
        .doc(patientIdOrId.toString())
        .get();

      let sessionPersistence: PatientCareSessionAggregatePersistenceDto | null =
        null;

      if (docSnapshot.exists) {
        sessionPersistence =
          docSnapshot.data() as PatientCareSessionAggregatePersistenceDto;
      } else {
        // Recherche par patientId
        const patientQuery = await collectionRef
          .where('patientId', '==', patientIdOrId.toString())
          .limit(1)
          .get();

        if (!patientQuery.empty) {
          const doc = patientQuery.docs[0];
          sessionPersistence =
            doc.data() as PatientCareSessionAggregatePersistenceDto;
        }
      }

      if (!sessionPersistence) {
        throw new RepositoryNotFoundError(
          `PatientCareSession with id or patient id [${patientIdOrId}] not found.`
        );
      }

      // Reconstruire les entités liées à partir des IDs stockés
      const recordDto = await this.buildCompleteRecord(sessionPersistence);

      return this.mapper.toDomain(recordDto);
    } catch (e: unknown) {
      if (
        e instanceof InfraMapToDomainError ||
        e instanceof RepositoryNotFoundError
      ) {
        throw e;
      } else {
        throw new RepositoryException(
          `[${patientIdOrId}]: Repository getting internal error`,
          e as Error
        );
      }
    }
  }

  private async buildCompleteRecord(
    sessionPersistence: PatientCareSessionAggregatePersistenceDto
  ): Promise<PatientCareSessionAggregatePersistenceRecordDto> {
    // Récupérer les entités liées par leurs IDs
    const currentPhase = sessionPersistence.currentPhase
      ? await this.carePhaseRepository.getById(sessionPersistence.currentPhase)
      : null;

    const phaseHistory = await Promise.all(
      sessionPersistence.phaseHistory.map(id =>
        this.carePhaseRepository.getById(id)
      )
    );

    const dailyRecords = await Promise.all(
      sessionPersistence.dailyRecords.map(id =>
        this.dailyCareRecordRepository.getById(id)
      )
    );

    const currentDailyRecord = sessionPersistence.currentDailyRecord
      ? await this.dailyCareRecordRepository.getById(
          sessionPersistence.currentDailyRecord
        )
      : null;

    const inbox = await Promise.all(
      sessionPersistence.inbox.map(id => this.messageRepository.getById(id))
    );

    return {
      ...sessionPersistence,
      currentPhase,
      currentDailyRecord,
      phaseHistory,
      dailyRecords,
      inbox,
      responses: sessionPersistence.responses, // UserResponse déjà complets
    };
  }

  // Override save pour sauvegarder les entités liées
  async save(entity: PatientCareSession): Promise<void> {
    try {
      // Sauvegarder d'abord les entités liées (works offline)
      const currentPhase = entity.getCurrentPhase();
      if (currentPhase) {
        await this.carePhaseRepository.save(currentPhase);
      }

      const phaseHistory = entity.getPhaseHistory();
      for (const phase of phaseHistory) {
        await this.carePhaseRepository.save(phase);
      }

      const dailyRecords = entity.getDailyRecords();
      for (const record of dailyRecords) {
        await this.dailyCareRecordRepository.save(record);
      }

      const currentDailyRecord = entity.getCurrentDailyRecord();
      if (currentDailyRecord) {
        await this.dailyCareRecordRepository.save(currentDailyRecord);
      }

      const inbox = entity.getInbox();
      for (const message of inbox) {
        await this.messageRepository.save(message);
      }

      // Ensuite sauvegarder l'entité principale
      await super.save(entity);
    } catch (e: unknown) {
      if (e instanceof InfraMapToDomainError) throw e;
      throw new RepositoryException(
        `[${entity.constructor.name}]: Repository saving internal Error`,
        e as Error,
        {}
      );
    }
  }
}
