import { Either, ExceptionBase, Result } from '@shared';
import { NextNutritionalDiagnosticDto } from '../../../../dtos';

export type GetNextNutritionalDiagnosticResponse = Either<
  ExceptionBase | unknown,
  Result<NextNutritionalDiagnosticDto[]>
>;
