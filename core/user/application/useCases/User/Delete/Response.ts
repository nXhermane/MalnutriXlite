import { Either, ExceptionBase, Result } from '@shared';

export type DeleteUserResponse = Either<
  ExceptionBase | unknown,
  Result<{ deleted: boolean }>
>;
