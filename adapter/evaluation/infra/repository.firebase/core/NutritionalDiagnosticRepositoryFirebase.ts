import {
  NutritionalDiagnostic,
  NutritionalDiagnosticRepository,
} from "@core/evaluation";
import { AggregateID, IEventBus, InfrastructureMapper } from "@shared";
import { FirebaseEntityBaseRepository } from "../../../../shared/repository.firebase";
import { NutritionalDiagnosticPersistenceDto } from "../../dtos";
import firestore from '@react-native-firebase/firestore';

export class NutritionalDiagnosticRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    NutritionalDiagnostic,
    NutritionalDiagnosticPersistenceDto
  >
  implements NutritionalDiagnosticRepository
{
  constructor(
    mapper: InfrastructureMapper<NutritionalDiagnostic, NutritionalDiagnosticPersistenceDto>,
    eventBus: IEventBus | null = null
  ) {
    super("nutritionalDiagnostics", mapper, eventBus);
  }

  async getByIdOrPatientId(patientIdOrId: AggregateID): Promise<NutritionalDiagnostic> {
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
        throw new Error(`NutritionalDiagnostic with id or patient id [${patientIdOrId}] not found.`);
      }

      const doc = querySnapshot.docs[0];
      const entity = this.mapper.toDomain(doc.data() as NutritionalDiagnosticPersistenceDto);
      return entity;
    } catch (e: unknown) {
      console.error(e);
      throw new Error(`Repository getting by patient ID or ID internal error: ${e}`);
    }
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<NutritionalDiagnostic[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<NutritionalDiagnostic> {
    return super.getById(id);
  }

  async save(entity: NutritionalDiagnostic): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: NutritionalDiagnostic): Promise<void> {
    return super.remove(entity);
  }
}
