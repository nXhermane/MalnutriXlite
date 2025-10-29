import { Either, ExceptionBase, Result } from '@/core/shared';
import { NextNutritionalAssessmentResultDto } from '../../../dtos';

export type NextGenerateDiagnosticResultResponse = Either<
  ExceptionBase | unknown,
  Result<NextNutritionalAssessmentResultDto>
>;
