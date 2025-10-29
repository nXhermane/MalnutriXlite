import { Either, ExceptionBase, Result } from '@shared';
import { UserDto } from '../../../dtos';

export type UpdateUserResponse = Either<
  ExceptionBase | unknown,
  Result<UserDto>
>;
