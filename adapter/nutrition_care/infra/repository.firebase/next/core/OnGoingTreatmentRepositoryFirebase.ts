import {
  OnGoingTreatment,
  OnGoingTreatmentRepository,
} from '@core/nutrition_care/domain/next/core';
import { AggregateID, IEventBus, InfrastructureMapper } from '@shared';
import { FirebaseEntityBaseRepository } from '../../../../../shared/repository.firebase';
import { OnGoingTreatmentPersistenceDto } from '../../../dtos/next/core';

export class OnGoingTreatmentRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    OnGoingTreatment,
    OnGoingTreatmentPersistenceDto
  >
  implements OnGoingTreatmentRepository
{
  constructor(
    mapper: InfrastructureMapper<
      OnGoingTreatment,
      OnGoingTreatmentPersistenceDto
    >,
    eventBus: IEventBus | null = null
  ) {
    super('onGoingTreatments', mapper, eventBus);
  }

  async exist(id: AggregateID): Promise<boolean> {
    return this._exist(id);
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<OnGoingTreatment[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<OnGoingTreatment> {
    return super.getById(id);
  }

  async save(entity: OnGoingTreatment): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: OnGoingTreatment): Promise<void> {
    return super.remove(entity);
  }
}
