import {
  GenerateUniqueId,
  handleError,
  left,
  Result,
  right,
  UseCase,
} from "@shared";
import { CreateUserRequest } from "./Request";
import { CreateUserResponse } from "./Response";
import { User, UserFactory, IUserRepository } from "../../../../domain";

export class CreateUserUseCase
  implements UseCase<CreateUserRequest, CreateUserResponse>
{
  constructor(
    private readonly idGenerator: GenerateUniqueId,
    private readonly userFactory: UserFactory,
    private readonly userRepository: IUserRepository
  ) {}

  async execute(request: CreateUserRequest): Promise<CreateUserResponse> {
    try {
      // Créer l'utilisateur via la factory
      const userResult = this.userFactory.createFromGoogleAuth(request.data);

      if (userResult.isFailure) {
        return left(userResult);
      }

      // Sauvegarder en base
      await this.userRepository.save(userResult.val);

      return right(Result.ok({ id: userResult.val.id }));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}
