import { CARE_PHASE_CODES } from '@/core/constants';
import { MedicalRecordVariables } from '@/core/nutrition_care/domain/next';
import { Either, ExceptionBase, Result } from '@shared';

export interface GenerateInitialPatientOrientationResultDto {
  code: string;
  treatmentPhase?: CARE_PHASE_CODES;
  variables: MedicalRecordVariables;
}

export type GenerateInitialPatientOrientationResponse = Either<
  ExceptionBase | unknown,
  Result<GenerateInitialPatientOrientationResultDto>
>;
