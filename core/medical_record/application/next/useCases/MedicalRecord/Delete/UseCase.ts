import {
  handleError,
  left,
  Result,
  right,
  UseCase,
} from "@shared";
import { DeleteMedicalRecordRequest } from "./Request";
import { DeleteMedicalRecordResponse } from "./Response";
import { MedicalRecordRepository } from "../../../../../domain/next/ports/secondary/repositories";

export class DeleteMedicalRecordUseCase
  implements
    UseCase<DeleteMedicalRecordRequest, DeleteMedicalRecordResponse>
{
  constructor(private readonly repository: MedicalRecordRepository) {}

  async execute(
    request: DeleteMedicalRecordRequest
  ): Promise<DeleteMedicalRecordResponse> {
    try {
      // Check if medical record exists
      const medicalRecord = await this.repository.getByPatientIdOrID(
        request.medicalRecordId
      );

      // Delete the medical record
      await this.repository.delete(request.medicalRecordId);

      return right(Result.ok(void 0));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}