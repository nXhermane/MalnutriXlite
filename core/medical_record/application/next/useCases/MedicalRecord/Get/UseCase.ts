import {
  handleError,
  left,
  Result,
  right,
  UseCase,
} from "@shared";
import { GetMedicalRecordRequest } from "./Request";
import { GetMedicalRecordResponse } from "./Response";
import { MedicalRecordRepository } from "../../../../../domain/next/ports/secondary/repositories";
import { MedicalRecordMapper } from "../../../mappers/MedicalRecordMapper";

export class GetMedicalRecordUseCase
  implements
    UseCase<GetMedicalRecordRequest, GetMedicalRecordResponse>
{
  constructor(
    private readonly repository: MedicalRecordRepository,
    private readonly mapper: MedicalRecordMapper
  ) {}

  async execute(
    request: GetMedicalRecordRequest
  ): Promise<GetMedicalRecordResponse> {
    try {
      const medicalRecord = await this.repository.getByPatientIdOrID(
        request.patientIdOrMedicalRecordId
      );

      const medicalRecordDto = this.mapper.toResponse(medicalRecord);

      return right(Result.ok(medicalRecordDto));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}