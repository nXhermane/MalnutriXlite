import { MedicalRecord, MedicalRecordRepository } from '@core/medical_record';
import { AggregateID, IEventBus, InfrastructureMapper } from '@shared';
import { FirebaseEntityBaseRepository } from '../../../shared/repository.firebase';
import { MedicalRecordPersistenceDto } from '../dtos';
import firestore from '@react-native-firebase/firestore';

export class MedicalRecordRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    MedicalRecord,
    MedicalRecordPersistenceDto
  >
  implements MedicalRecordRepository
{
  constructor(
    mapper: InfrastructureMapper<MedicalRecord, MedicalRecordPersistenceDto>,
    eventBus: IEventBus | null = null
  ) {
    super('medicalRecords', mapper, eventBus);
  }

  async getByPatientIdOrID(patientIdOrId: AggregateID): Promise<MedicalRecord> {
    try {
      const collectionRef = this.getUserCollectionRef();

      // Recherche par ID exact
      let querySnapshot = await collectionRef
        .where('id', '==', patientIdOrId.toString())
        .limit(1)
        .get();

      // Si pas trouvé, recherche par patientId
      if (querySnapshot.empty) {
        querySnapshot = await collectionRef
          .where('patientId', '==', patientIdOrId.toString())
          .limit(1)
          .get();
      }

      if (querySnapshot.empty) {
        throw new Error(
          `MedicalRecord with id or patient id [${patientIdOrId}] not found.`
        );
      }

      const doc = querySnapshot.docs[0];
      const entity = this.mapper.toDomain(
        doc.data() as MedicalRecordPersistenceDto
      );
      return entity;
    } catch (e: unknown) {
      console.error(e);
      throw new Error(
        `Repository getting by patient ID or ID internal error: ${e}`
      );
    }
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<MedicalRecord[]> {
    return super.getAll();
  }

  async save(entity: MedicalRecord): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: MedicalRecord): Promise<void> {
    return super.remove(entity);
  }
}
