import {
  handleError,
  left,
  Result,
  right,
  UseCase,
} from "@shared";
import { ExistsRequest } from "./Request";
import { ExistsResponse } from "./Response";
import { IUserRepository } from "../../../../domain";

export class ExistsUseCase implements UseCase<ExistsRequest, ExistsResponse> {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(request: ExistsRequest): Promise<ExistsResponse> {
    try {
      const exists = await this.userRepository.exists(request.email);
      return right(Result.ok({ exists }));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}
