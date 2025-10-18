import { AggregateID, AppServiceResponse, Message } from "@shared";
import {
  CreateUserRequest,
  AuthenticateUserRequest,
  GetUserRequest,
  UpdateUserRequest,
  DeleteUserRequest,
  FindByEmailRequest,
  FindByFirebaseIdRequest,
  ExistsRequest,
  GetUserProfileRequest,
  GetUserPreferencesRequest,
} from "../../useCases";
import { UserDto, UserProfileDto, UserPreferencesDto } from "../../dtos";

export interface IUserService {
  // Authentification & création
  createUser(
    req: CreateUserRequest
  ): Promise<AppServiceResponse<{ id: AggregateID }> | Message>;

  authenticateUser(
    req: AuthenticateUserRequest
  ): Promise<AppServiceResponse<UserDto> | Message>;

  // Gestion utilisateur
  getUser(
    req: GetUserRequest
  ): Promise<AppServiceResponse<UserDto> | Message>;

  updateUser(
    req: UpdateUserRequest
  ): Promise<AppServiceResponse<UserDto> | Message>;

  deleteUser(
    req: DeleteUserRequest
  ): Promise<AppServiceResponse<boolean> | Message>;

  // Queries
  findByEmail(
    req: FindByEmailRequest
  ): Promise<AppServiceResponse<UserDto | null> | Message>;

  findByFirebaseId(
    req: FindByFirebaseIdRequest
  ): Promise<AppServiceResponse<UserDto | null> | Message>;

  exists(
    req: ExistsRequest
  ): Promise<AppServiceResponse<{ exists: boolean }> | Message>;

  // Gestion séparée
  getUserProfile(
    req: GetUserProfileRequest
  ): Promise<AppServiceResponse<UserProfileDto | null> | Message>;

  getUserPreferences(
    req: GetUserPreferencesRequest
  ): Promise<AppServiceResponse<UserPreferencesDto> | Message>;
}
