import { Either, ExceptionBase, Result } from '@shared';
import { UserDto } from '../../../dtos';

export type FindByGoogleIdResponse = Either<
  ExceptionBase | unknown,
  Result<UserDto | null>
>;
