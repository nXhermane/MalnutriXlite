import { Either, ExceptionBase, Result } from '@shared';
import { UserProfileDto } from '../../../dtos';

export type GetUserProfileResponse = Either<
  ExceptionBase | unknown,
  Result<UserProfileDto | null>
>;
