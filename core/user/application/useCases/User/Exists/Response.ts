import { Either, ExceptionBase, Result } from '@shared';

export type ExistsResponse = Either<
  ExceptionBase | unknown,
  Result<{ exists: boolean }>
>;
