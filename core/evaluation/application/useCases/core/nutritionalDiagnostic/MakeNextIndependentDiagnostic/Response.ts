import { Either, ExceptionBase, Result } from '@shared';
import { NutritionalAssessmentResultDto } from '../../../../dtos';

export type MakeNextIndependentDiagnosticResponse = Either<
  unknown | ExceptionBase,
  Result<NutritionalAssessmentResultDto>
>;
