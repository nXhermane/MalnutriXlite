import {
  handleError,
  left,
  Result,
  right,
  UseCase,
} from "@shared";
import { FindByEmailRequest } from "./Request";
import { FindByEmailResponse } from "./Response";
import { IUserRepository } from "../../../../domain";
import { UserMapper } from "../../../mappers";

export class FindByEmailUseCase implements UseCase<FindByEmailRequest, FindByEmailResponse> {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly userMapper: UserMapper
  ) {}

  async execute(request: FindByEmailRequest): Promise<FindByEmailResponse> {
    try {
      // Recherche par email
      const user = await this.userRepository.findByEmail(request.email);

      if (!user) {
        // Retourner null si utilisateur non trouvé
        return right(Result.ok(null));
      }

      // Convertir en DTO
      const userDto = this.userMapper.toResponse(user);
      return right(Result.ok(userDto));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}
