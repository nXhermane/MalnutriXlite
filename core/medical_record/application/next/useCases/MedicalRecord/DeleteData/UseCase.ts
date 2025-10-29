import { handleError, left, Result, right, UseCase } from '@shared';
import { DeleteDataFromNextMedicalRecordRequest } from './Request';
import { DeleteDataFromNextMedicalRecordResponse } from './Response';
import { MedicalRecordRepository } from '../../../../../domain/next/ports/secondary/repositories';

export class DeleteDataFromNextMedicalRecordUseCase
  implements
    UseCase<
      DeleteDataFromNextMedicalRecordRequest,
      DeleteDataFromNextMedicalRecordResponse
    >
{
  constructor(private readonly repository: MedicalRecordRepository) {}

  async execute(
    request: DeleteDataFromNextMedicalRecordRequest
  ): Promise<DeleteDataFromNextMedicalRecordResponse> {
    try {
      // Récupérer le medical record
      const medicalRecord = await this.repository.getByPatientIdOrID(
        request.medicalRecordId
      );

      // Supprimer les données selon le type
      this.deleteDataFromMedicalRecord(medicalRecord, request.data);

      // Sauvegarder les changements
      await this.repository.save(medicalRecord);

      return right(Result.ok(void 0));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }

  private deleteDataFromMedicalRecord(
    medicalRecord: any, // Type MedicalRecord du domaine next
    data: DeleteDataFromNextMedicalRecordRequest['data']
  ): void {
    if (data.anthropometricData) {
      data.anthropometricData.forEach(id =>
        medicalRecord.deleteAnthropometricRecord(id)
      );
    }
    if (data.biologicalData) {
      data.biologicalData.forEach(id =>
        medicalRecord.deleteBiologicalRecord(id)
      );
    }
    if (data.complicationData) {
      data.complicationData.forEach(id =>
        medicalRecord.deleteComplicationRecord(id)
      );
    }
    if (data.dataFields) {
      data.dataFields.forEach(id => medicalRecord.deleteDataFieldResponse(id));
    }
    if (data.appetiteTests) {
      data.appetiteTests.forEach(id =>
        medicalRecord.deleteAppetiteTestRecord(id)
      );
    }
    if (data.orientationRecords) {
      data.orientationRecords.forEach(id =>
        medicalRecord.deleteOrientationRecord(id)
      );
    }
  }
}
