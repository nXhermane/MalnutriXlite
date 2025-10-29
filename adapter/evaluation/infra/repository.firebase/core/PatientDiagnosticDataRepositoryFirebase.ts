import {
  PatientDiagnosticData,
  PatientDiagnosticDataRepository,
} from '@core/evaluation';
import { AggregateID, IEventBus, InfrastructureMapper } from '@shared';
import { FirebaseEntityBaseRepository } from '../../../../shared/repository.firebase';
import { PatientDiagnosticDataPersistenceDto } from '../../dtos';

export class PatientDiagnosticDataRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    PatientDiagnosticData,
    PatientDiagnosticDataPersistenceDto
  >
  implements PatientDiagnosticDataRepository
{
  constructor(
    mapper: InfrastructureMapper<
      PatientDiagnosticData,
      PatientDiagnosticDataPersistenceDto
    >,
    eventBus: IEventBus | null = null
  ) {
    super('patientDiagnosticData', mapper, eventBus);
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<PatientDiagnosticData[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<PatientDiagnosticData> {
    return super.getById(id);
  }

  async save(entity: PatientDiagnosticData): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: PatientDiagnosticData): Promise<void> {
    return super.remove(entity);
  }
}
