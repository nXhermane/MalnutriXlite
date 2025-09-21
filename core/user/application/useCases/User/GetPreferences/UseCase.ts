import {
  handleError,
  left,
  Result,
  right,
  UseCase,
} from "@shared";
import { GetUserPreferencesRequest } from "./Request";
import { GetUserPreferencesResponse } from "./Response";
import { IUserRepository } from "../../../../domain";

export class GetUserPreferencesUseCase implements UseCase<GetUserPreferencesRequest, GetUserPreferencesResponse> {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(request: GetUserPreferencesRequest): Promise<GetUserPreferencesResponse> {
    try {
      const user = await this.userRepository.getById(request.userId);
      const preferences = user.getPreferences();

      const preferencesDto = {
        id: preferences.id,
        language: preferences.getLanguage(),
        theme: preferences.getTheme(),
        notificationsEnabled: preferences.isNotificationsEnabled(),
        autoSyncEnabled: preferences.isAutoSyncEnabled(),
        offlineModeEnabled: preferences.isOfflineModeEnabled(),
        units: preferences.getUnits(),
        createdAt: preferences.createdAt,
        updatedAt: preferences.updatedAt,
      };

      return right(Result.ok(preferencesDto));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}
