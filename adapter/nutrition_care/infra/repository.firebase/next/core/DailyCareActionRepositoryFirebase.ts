import {
  DailyCareAction,
  DailyCareActionRepository,
} from '@core/nutrition_care/domain/next/core';
import { AggregateID, IEventBus, InfrastructureMapper } from '@shared';
import { FirebaseEntityBaseRepository } from '../../../../../shared/repository.firebase';
import { DailyCareActionPersistenceDto } from '../../../dtos/next/core';

export class DailyCareActionRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    DailyCareAction,
    DailyCareActionPersistenceDto
  >
  implements DailyCareActionRepository
{
  constructor(
    mapper: InfrastructureMapper<
      DailyCareAction,
      DailyCareActionPersistenceDto
    >,
    eventBus: IEventBus | null = null
  ) {
    super('dailyCareActions', mapper, eventBus);
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<DailyCareAction[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<DailyCareAction> {
    return super.getById(id);
  }

  async save(entity: DailyCareAction): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: DailyCareAction): Promise<void> {
    return super.remove(entity);
  }
}
