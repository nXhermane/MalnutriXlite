import {
  DailyCareAction,
  DailyCareRecord,
  DailyCareRecordRepository,
  DailyMonitoringTask,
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
  DailyCareRecordPersistenceDto,
  DailyCareRecordPersistenceRecordDto,
} from '../../../dtos/next/core';

export class DailyCareRecordRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    DailyCareRecord,
    DailyCareRecordPersistenceDto,
    DailyCareRecordPersistenceRecordDto
  >
  implements DailyCareRecordRepository
{
  constructor(
    mapper: InfrastructureMapper<
      DailyCareRecord,
      DailyCareRecordPersistenceDto,
      DailyCareRecordPersistenceRecordDto
    >,
    eventBus: IEventBus | null = null,
    private dailyCareActionRepository: Repository<DailyCareAction>,
    private dailyMonitoringTaskRepository: Repository<DailyMonitoringTask>
  ) {
    super('dailyCareRecords', mapper, eventBus);
  }

  async exist(id: AggregateID): Promise<boolean> {
    return this._exist(id);
  }

  // Override getById pour gérer la reconstruction complexe
  async getById(id: AggregateID): Promise<DailyCareRecord> {
    try {
      const docRef = this.getUserCollectionRef().doc(id.toString());
      const docSnapshot = await docRef.get();

      if (!docSnapshot.exists) {
        throw new RepositoryNotFoundError(
          `DailyCareRecord with id [${id}] not found.`
        );
      }

      const record = docSnapshot.data() as DailyCareRecordPersistenceDto;

      // Reconstruire les entités liées à partir des IDs stockés
      const recordDto = await this.buildCompleteRecord(record);

      return this.mapper.toDomain(recordDto);
    } catch (e: unknown) {
      if (
        e instanceof InfraMapToDomainError ||
        e instanceof RepositoryNotFoundError
      ) {
        throw e;
      } else {
        throw new RepositoryException(
          `[${id}]: Repository getting internal error`,
          e as Error
        );
      }
    }
  }

  private async buildCompleteRecord(
    recordPersistence: DailyCareRecordPersistenceDto
  ): Promise<DailyCareRecordPersistenceRecordDto> {
    // Récupérer les entités liées par leurs IDs
    const treatmentActions = await Promise.all(
      recordPersistence.treatmentActions.map(id =>
        this.dailyCareActionRepository.getById(id)
      )
    );

    const monitoringTasks = await Promise.all(
      recordPersistence.monitoringTasks.map(id =>
        this.dailyMonitoringTaskRepository.getById(id)
      )
    );

    return {
      ...recordPersistence,
      treatmentActions,
      monitoringTasks,
    };
  }

  // Override save pour sauvegarder les entités liées
  async save(entity: DailyCareRecord): Promise<void> {
    try {
      // Sauvegarder d'abord les entités liées
      const treatmentActions = entity.getProps().treatmentActions;
      for (const action of treatmentActions) {
        await this.dailyCareActionRepository.save(action);
      }

      const monitoringTasks = entity.getProps().monitoringTasks;
      for (const task of monitoringTasks) {
        await this.dailyMonitoringTaskRepository.save(task);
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
