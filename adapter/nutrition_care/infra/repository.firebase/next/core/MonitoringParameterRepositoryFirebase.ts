import {
  MonitoringParameter,
  MonitoringParameterRepository,
} from '@core/nutrition_care/domain/next/core';
import { AggregateID, IEventBus, InfrastructureMapper } from '@shared';
import { FirebaseEntityBaseRepository } from '../../../../../shared/repository.firebase';
import { MonitoringParameterPersistenceDto } from '../../../dtos/next/core';

export class MonitoringParameterRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    MonitoringParameter,
    MonitoringParameterPersistenceDto
  >
  implements MonitoringParameterRepository
{
  constructor(
    mapper: InfrastructureMapper<
      MonitoringParameter,
      MonitoringParameterPersistenceDto
    >,
    eventBus: IEventBus | null = null
  ) {
    super('monitoringParameters', mapper, eventBus);
  }

  async exist(id: AggregateID): Promise<boolean> {
    return this._exist(id);
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<MonitoringParameter[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<MonitoringParameter> {
    return super.getById(id);
  }

  async save(entity: MonitoringParameter): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: MonitoringParameter): Promise<void> {
    return super.remove(entity);
  }
}
