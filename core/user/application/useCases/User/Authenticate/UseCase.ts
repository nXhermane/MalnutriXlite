import { handleError, left, Result, right, UseCase } from '@shared';
import { AuthenticateUserRequest } from './Request';
import { AuthenticateUserResponse } from './Response';
import { IUserRepository } from '../../../../domain';
import { UserMapper } from '../../../mappers';

export class AuthenticateUserUseCase
  implements UseCase<AuthenticateUserRequest, AuthenticateUserResponse>
{
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly userMapper: UserMapper
  ) {}

  async execute(
    request: AuthenticateUserRequest
  ): Promise<AuthenticateUserResponse> {
    try {
      // Recherche par Firebase ID
      const user = await this.userRepository.findByFirebaseId(
        request.data.firebaseId
      );

      if (!user) {
        return left(new Error('User not found'));
      }

      // Vérifier que l'email correspond
      if (user.getEmail() !== request.data.email) {
        return left(new Error('Email mismatch'));
      }

      // Mettre à jour lastLoginAt
      user.recordLogin();
      await this.userRepository.save(user);

      // Retourner l'utilisateur authentifié
      const userDto = this.userMapper.toResponse(user);
      return right(Result.ok(userDto));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}
