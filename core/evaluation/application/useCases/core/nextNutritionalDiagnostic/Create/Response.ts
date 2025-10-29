import { AggregateID, Either, ExceptionBase, Result } from '@shared';

export type CreateNextNutritionalDiagnosticResponse = Either<
  ExceptionBase | unknown,
  Result<{ id: AggregateID }>
>;
