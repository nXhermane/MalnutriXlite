import {
  GenerateUniqueId,
  handleError,
  left,
  Result,
  right,
  UseCase,
} from "@shared";
import { CreateMedicalRecordRequest } from "./Request";
import { CreateMedicalRecordResponse } from "./Response";
import { MedicalRecord } from "../../../../../domain/next/models/aggregates";
import { MedicalRecordRepository } from "../../../../../domain/next/ports/secondary/repositories";
import { MedicalRecordMapper } from "../../../mappers/MedicalRecordMapper";

export class CreateMedicalRecordUseCase
  implements
    UseCase<CreateMedicalRecordRequest, CreateMedicalRecordResponse>
{
  constructor(
    private readonly idGenerator: GenerateUniqueId,
    private readonly repository: MedicalRecordRepository,
    private readonly mapper: MedicalRecordMapper
  ) {}

  async execute(
    request: CreateMedicalRecordRequest
  ): Promise<CreateMedicalRecordResponse> {
    try {
      const medicalRecordResult = MedicalRecord.create(
        { patientId: request.patientId },
        this.idGenerator.generate().toValue()
      );

      if (medicalRecordResult.isFailure) {
        return left(medicalRecordResult);
      }

      await this.repository.save(medicalRecordResult.val);

      const medicalRecordDto = this.mapper.toResponse(medicalRecordResult.val);

      return right(Result.ok(medicalRecordDto));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}