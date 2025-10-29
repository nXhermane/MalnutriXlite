import {
  DailyMonitoringTask,
  DailyMonitoringTaskRepository,
} from '@core/nutrition_care/domain/next/core';
import { AggregateID, IEventBus, InfrastructureMapper } from '@shared';
import { FirebaseEntityBaseRepository } from '../../../../../shared/repository.firebase';
import { DailyMonitoringTaskPersistenceDto } from '../../../dtos/next/core';

export class DailyMonitoringTaskRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    DailyMonitoringTask,
    DailyMonitoringTaskPersistenceDto
  >
  implements DailyMonitoringTaskRepository
{
  constructor(
    mapper: InfrastructureMapper<
      DailyMonitoringTask,
      DailyMonitoringTaskPersistenceDto
    >,
    eventBus: IEventBus | null = null
  ) {
    super('dailyMonitoringTasks', mapper, eventBus);
  }

  async exist(id: AggregateID): Promise<boolean> {
    return this._exist(id);
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<DailyMonitoringTask[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<DailyMonitoringTask> {
    return super.getById(id);
  }

  async save(entity: DailyMonitoringTask): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: DailyMonitoringTask): Promise<void> {
    return super.remove(entity);
  }
}
