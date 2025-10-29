import {
  NutritionalAssessmentResult,
  NutritionalAssessmentResultRepository,
} from '@core/evaluation';
import { AggregateID, IEventBus, InfrastructureMapper } from '@shared';
import { FirebaseEntityBaseRepository } from '../../../../shared/repository.firebase';
import { NutritionalAssessmentResultPersistenceDto } from '../../dtos';

export class NutritionalAssessmentResultRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    NutritionalAssessmentResult,
    NutritionalAssessmentResultPersistenceDto
  >
  implements NutritionalAssessmentResultRepository
{
  constructor(
    mapper: InfrastructureMapper<
      NutritionalAssessmentResult,
      NutritionalAssessmentResultPersistenceDto
    >,
    eventBus: IEventBus | null = null
  ) {
    super('nutritionalAssessmentResults', mapper, eventBus);
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<NutritionalAssessmentResult[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<NutritionalAssessmentResult> {
    return super.getById(id);
  }

  async save(entity: NutritionalAssessmentResult): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: NutritionalAssessmentResult): Promise<void> {
    return super.remove(entity);
  }
}
