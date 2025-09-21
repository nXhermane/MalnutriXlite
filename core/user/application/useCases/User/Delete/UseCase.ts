import {
  handleError,
  left,
  Result,
  right,
  UseCase,
} from "@shared";
import { DeleteUserRequest } from "./Request";
import { DeleteUserResponse } from "./Response";
import { IUserRepository } from "../../../../domain";

export class DeleteUserUseCase implements UseCase<DeleteUserRequest, DeleteUserResponse> {
  constructor(
    private readonly userRepository: IUserRepository
  ) {}

  async execute(request: DeleteUserRequest): Promise<DeleteUserResponse> {
    try {
      // Vérifier que l'utilisateur existe
      const user = await this.userRepository.getById(request.id);
      user.delete();
      // Supprimer l'utilisateur
      await this.userRepository.delete(request.id);

      return right(Result.ok({ deleted: true }));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}
