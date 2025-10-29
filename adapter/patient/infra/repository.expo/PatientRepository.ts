import { Patient, PatientRepository } from '@core/patient';
import { EntityBaseRepositoryExpo } from '../../../shared';
import { PatientPersistenceDto } from '../dtos';
import { patients } from './db';
import { AggregateID } from '@shared';

export class PatientRepositoryExpoImpl
  extends EntityBaseRepositoryExpo<
    Patient,
    PatientPersistenceDto,
    typeof patients
  >
  implements PatientRepository
{
  // Nom d'entité pour synchronisation
  protected readonly entityType = 'patient' as const;

  async exist(id: AggregateID): Promise<boolean> {
    return this._exist(id);
  }
}
