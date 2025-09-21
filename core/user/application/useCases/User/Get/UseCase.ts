import {
  handleError,
  left,
  Result,
  right,
  UseCase,
} from "@shared";
import { GetUserRequest } from "./Request";
import { GetUserResponse } from "./Response";
import { User } from "../../../../domain";
import { IUserRepository } from "../../../../domain";
import { UserMapper } from "../../../mappers";

export class GetUserUseCase implements UseCase<GetUserRequest, GetUserResponse> {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly userMapper: UserMapper
  ) {}

  async execute(request: GetUserRequest): Promise<GetUserResponse> {
    try {
      // Récupérer l'utilisateur depuis le repository
      const user = await this.userRepository.getById(request.id);

      // Convertir en DTO
      const userDto = this.userMapper.toResponse(user);

      return right(Result.ok(userDto));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}
