import { Either, ExceptionBase, Result } from "@shared";
import { AnthropometricRecordDto } from "../../../dtos/MedicalRecordDto";

export type GetNormalizedAnthropometricDataResponse = Either<
    ExceptionBase | unknown,
    Result<AnthropometricRecordDto[]
    >
>;