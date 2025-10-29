import { Either, ExceptionBase, Result } from '@shared';
import { UserPreferencesDto } from '../../../dtos';

export type GetUserPreferencesResponse = Either<
  ExceptionBase | unknown,
  Result<UserPreferencesDto>
>;
