import {
  NutritionalAssessmentResult,
  NutritionalAssessmentResultRepository,
  NutritionalDiagnostic,
  NutritionalDiagnosticRepository,
  PatientDiagnosticData,
  PatientDiagnosticDataRepository,
} from '@core/evaluation';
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
  NutritionalAssessmentResultPersistenceDto,
  NutritionalDiagnosticPersistenceDto,
  PatientDiagnosticDataPersistenceDto,
} from '../../dtos';

export interface NutritionalDiagnosticRepoParams {
  result: NutritionalAssessmentResultRepository;
  diagnosticData: PatientDiagnosticDataRepository;
}
export interface NutritionalDiagnosticMapperParams {
  result: InfrastructureMapper<
    NutritionalAssessmentResult,
    NutritionalAssessmentResultPersistenceDto
  >;
  diagnosticData: InfrastructureMapper<
    PatientDiagnosticData,
    PatientDiagnosticDataPersistenceDto
  >;
}

export class NutritionalDiagnosticRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    NutritionalDiagnostic,
    NutritionalDiagnosticPersistenceDto
  >
  implements NutritionalDiagnosticRepository
{
  constructor(
    mapper: InfrastructureMapper<
      NutritionalDiagnostic,
      NutritionalDiagnosticPersistenceDto
    >,
    eventBus: IEventBus | null = null,
    private repos: NutritionalDiagnosticRepoParams,
    private mappers: NutritionalDiagnosticMapperParams
  ) {
    super('nutritionalDiagnostics', mapper, eventBus);
  }

  override async save(entity: NutritionalDiagnostic): Promise<void> {
    try {
      // Save related entities first (works offline)
      await this.repos.diagnosticData.save(entity.getProps().patientData);
      if (entity.getProps().result) {
        await this.repos.result.save(
          entity.getProps().result as NutritionalAssessmentResult
        );
      }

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

  override async getAll(): Promise<NutritionalDiagnostic[]> {
    throw new Error('Not Usable');
  }

  override async getById(id: AggregateID): Promise<NutritionalDiagnostic> {
    throw new Error('Not Usable');
  }

  async getByIdOrPatientId(id: AggregateID): Promise<NutritionalDiagnostic> {
    try {
      const collectionRef = this.getUserCollectionRef();

      // Recherche par ID exact
      const docSnapshot = await collectionRef.doc(id.toString()).get();

      let entityRecord: NutritionalDiagnosticPersistenceDto | null = null;

      if (docSnapshot.exists) {
        entityRecord =
          docSnapshot.data() as NutritionalDiagnosticPersistenceDto;
      } else {
        // Recherche par patientId
        const patientQuery = await collectionRef
          .where('patientId', '==', id.toString())
          .limit(1)
          .get();

        if (!patientQuery.empty) {
          const doc = patientQuery.docs[0];
          entityRecord = doc.data() as NutritionalDiagnosticPersistenceDto;
        }
      }

      if (!entityRecord) {
        throw new RepositoryNotFoundError(`Entity with id [${id}] not found.`);
      }

      const entityPersistenceType = await this.toDomain({
        ...entityRecord,
        result: (entityRecord as any).result,
        patientData: (entityRecord as any).patientData,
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
          `[${id}]: Repository getting internal error`,
          e as Error
        );
      }
    }
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: NutritionalDiagnostic): Promise<void> {
    return super.remove(entity);
  }

  private async toDomain(
    record: NutritionalDiagnosticPersistenceDto & {
      result: string | undefined;
      patientData: string;
    }
  ): Promise<NutritionalDiagnosticPersistenceDto> {
    const result = record.result
      ? await this.repos.result.getById(record.result)
      : undefined;
    const patientData = await this.repos.diagnosticData.getById(
      record.patientData
    );

    return {
      ...record,
      result: result ? this.mappers.result.toPersistence(result) : undefined,
      patientData: this.mappers.diagnosticData.toPersistence(patientData),
    };
  }
}
