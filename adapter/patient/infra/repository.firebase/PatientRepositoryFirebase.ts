import { Patient, PatientRepository } from "@core/patient";
import { AggregateID, IEventBus, InfrastructureMapper } from "@shared";
import { FirebaseEntityBaseRepository } from "../../../shared/repository.firebase";
import { PatientPersistenceDto } from "../dtos";

export class PatientRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    Patient,
    PatientPersistenceDto
  >
  implements PatientRepository
{
  constructor(
    mapper: InfrastructureMapper<Patient, PatientPersistenceDto>,
    eventBus: IEventBus | null = null
  ) {
    super("patients", mapper, eventBus);
  }

  async exist(id: AggregateID): Promise<boolean> {
    return this._exist(id);
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<Patient[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<Patient> {
    return super.getById(id);
  }

  async save(entity: Patient): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: Patient): Promise<void> {
    return super.remove(entity);
  }
}
