import {
  PatientCurrentState,
  PatientCurrentStateRepository,
} from '@core/nutrition_care';
import { AggregateID, IEventBus, InfrastructureMapper } from '@shared';
import { FirebaseEntityBaseRepository } from '../../../../shared/repository.firebase';
import { PatientCurrentStatePersistenceDto } from '../../dtos';

export class PatientCurrentStateRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    PatientCurrentState,
    PatientCurrentStatePersistenceDto
  >
  implements PatientCurrentStateRepository
{
  constructor(
    mapper: InfrastructureMapper<
      PatientCurrentState,
      PatientCurrentStatePersistenceDto
    >,
    eventBus: IEventBus | null = null
  ) {
    super('patientCurrentStates', mapper, eventBus);
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<PatientCurrentState[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<PatientCurrentState> {
    return super.getById(id);
  }

  async save(entity: PatientCurrentState): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: PatientCurrentState): Promise<void> {
    return super.remove(entity);
  }
}
