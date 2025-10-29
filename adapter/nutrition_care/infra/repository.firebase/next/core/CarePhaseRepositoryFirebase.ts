import {
  CarePhase,
  CarePhaseRepository,
  MonitoringParameterRepository,
  OnGoingTreatmentRepository,
} from '@core/nutrition_care/domain/next/core';
import {
  AggregateID,
  IEventBus,
  InfraMapToDomainError,
  InfrastructureMapper,
} from '@shared';
import {
  RepositoryException,
  RepositoryNotFoundError,
} from '../../../../../shared/repository.expo/expo.repository.errors';
import { FirebaseEntityBaseRepository } from '../../../../../shared/repository.firebase';
import {
  CarePhasePersistenceDto,
  CarePhasePersistenceRecordDto,
} from '../../../dtos/next/core';

export class CarePhaseRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    CarePhase,
    CarePhasePersistenceDto,
    CarePhasePersistenceRecordDto
  >
  implements CarePhaseRepository
{
  constructor(
    mapper: InfrastructureMapper<
      CarePhase,
      CarePhasePersistenceDto,
      CarePhasePersistenceRecordDto
    >,
    eventBus: IEventBus | null = null,
    private monitoringParameterRepository: MonitoringParameterRepository,
    private onGoingTreatmentRepository: OnGoingTreatmentRepository
  ) {
    super('carePhases', mapper, eventBus);
  }

  async exist(id: AggregateID): Promise<boolean> {
    return this._exist(id);
  }

  // Override getById pour gérer la reconstruction complexe
  async getById(id: AggregateID): Promise<CarePhase> {
    try {
      const docRef = this.getUserCollectionRef().doc(id.toString());
      const docSnapshot = await docRef.get();

      if (!docSnapshot.exists) {
        throw new RepositoryNotFoundError(
          `CarePhase with id [${id}] not found.`
        );
      }

      const record = docSnapshot.data() as CarePhasePersistenceDto;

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
    phasePersistence: CarePhasePersistenceDto
  ): Promise<CarePhasePersistenceRecordDto> {
    // Récupérer les entités liées par leurs IDs
    const monitoringParameters = await Promise.all(
      phasePersistence.monitoringParameters.map(id =>
        this.monitoringParameterRepository.getById(id)
      )
    );

    const onGoingTreatments = await Promise.all(
      phasePersistence.onGoingTreatments.map(id =>
        this.onGoingTreatmentRepository.getById(id)
      )
    );

    return {
      ...phasePersistence,
      monitoringParameters,
      onGoingTreatments,
    };
  }

  // Override save pour sauvegarder les entités liées
  async save(entity: CarePhase): Promise<void> {
    try {
      // Sauvegarder d'abord les entités liées
      const monitoringParameters = entity.getProps().monitoringParameters;
      for (const param of monitoringParameters) {
        await this.monitoringParameterRepository.save(param);
      }

      const onGoingTreatments = entity.getProps().onGoingTreatments;
      for (const treatment of onGoingTreatments) {
        await this.onGoingTreatmentRepository.save(treatment);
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
