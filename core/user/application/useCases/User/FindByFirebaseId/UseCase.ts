import { handleError, left, Result, right, UseCase } from '@shared';
import { FindByFirebaseIdRequest } from './Request';
import { FindByFirebaseIdResponse } from './Response';
import { IUserRepository } from '../../../../domain';
import { UserMapper } from '../../../mappers';

export class FindByFirebaseIdUseCase
  implements UseCase<FindByFirebaseIdRequest, FindByFirebaseIdResponse>
{
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly userMapper: UserMapper
  ) {}

  async execute(
    request: FindByFirebaseIdRequest
  ): Promise<FindByFirebaseIdResponse> {
    try {
      const user = await this.userRepository.findByFirebaseId(
        request.firebaseId
      );

      if (!user) {
        return right(Result.ok(null));
      }

      const userDto = this.userMapper.toResponse(user);
      return right(Result.ok(userDto));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}
