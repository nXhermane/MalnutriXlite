import {
  MedicalRecord,
  MedicalRecordRepository,
} from '@core/medical_record/domain/next';
import {
  EntityBaseRepositoryExpo,
  RepositoryException,
  RepositoryNotFoundError,
} from '../../../../shared';

import { AggregateID, InfraMapToDomainError } from '@shared';
import { eq, or } from 'drizzle-orm';
import { MedicalRecordPersistenceDto } from '../dtos';
import { next_medical_records } from './db';

export class MedicalRecordRepositoryExpoImpl
  extends EntityBaseRepositoryExpo<
    MedicalRecord,
    MedicalRecordPersistenceDto,
    typeof next_medical_records
  >
  implements MedicalRecordRepository
{
  // Nom d'entité pour synchronisation
  protected readonly entityType = 'next_medical_record' as const;
  async getByPatientIdOrID(patientIdOrId: AggregateID): Promise<MedicalRecord> {
    try {
      const entityPersistenceType = await this.db
        .select()
        .from(this.table)
        .where(
          or(
            eq(this.table.id, patientIdOrId as string),
            eq(this.table.patientId, patientIdOrId as string)
          )
        )
        .get();
      if (!entityPersistenceType)
        throw new RepositoryNotFoundError(
          `MedicalRecord with id or patient id  [${patientIdOrId}] not found.`
        );
      const entity = this.mapper.toDomain(
        entityPersistenceType as MedicalRecordPersistenceDto
      );
      return entity;
    } catch (e: unknown) {
      if (
        e instanceof InfraMapToDomainError ||
        e instanceof RepositoryNotFoundError
      ) {
        throw e;
      } else {
        throw new RepositoryException(
          `[${patientIdOrId}]: Repository getting internal error`,
          e as Error
        );
      }
    }
  }
}
