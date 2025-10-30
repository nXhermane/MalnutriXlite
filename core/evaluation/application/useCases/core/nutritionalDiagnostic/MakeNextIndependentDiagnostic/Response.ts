import { Either, ExceptionBase, Result } from '@shared';
import { NextNutritionalAssessmentResultDto } from '../../../../dtos';

export type MakeNextIndependentDiagnosticResponse = Either<
  unknown | ExceptionBase,
  Result<NextNutritionalAssessmentResultDto>
>;
