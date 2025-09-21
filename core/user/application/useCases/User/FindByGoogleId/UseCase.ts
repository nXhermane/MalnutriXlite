import {
  handleError,
  left,
  Result,
  right,
  UseCase,
} from "@shared";
import { FindByGoogleIdRequest } from "./Request";
import { FindByGoogleIdResponse } from "./Response";
import { IUserRepository } from "../../../../domain";
import { UserMapper } from "../../../mappers";

export class FindByGoogleIdUseCase implements UseCase<FindByGoogleIdRequest, FindByGoogleIdResponse> {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly userMapper: UserMapper
  ) {}

  async execute(request: FindByGoogleIdRequest): Promise<FindByGoogleIdResponse> {
    try {
      const user = await this.userRepository.findByGoogleId(request.googleId);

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
