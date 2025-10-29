import { AggregateID, Either, ExceptionBase, Result } from '@shared';

export type CreateUserResponse = Either<
  ExceptionBase | unknown,
  Result<{ id: AggregateID }>
>;
