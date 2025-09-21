import { UseCase } from "@shared";
import {
  CreateUserRequest,
  CreateUserResponse,
  AuthenticateUserRequest,
  AuthenticateUserResponse,
  GetUserRequest,
  GetUserResponse,
  UpdateUserRequest,
  UpdateUserResponse,
  DeleteUserRequest,
  DeleteUserResponse,
  FindByEmailRequest,
  FindByEmailResponse,
  FindByGoogleIdRequest,
  FindByGoogleIdResponse,
  ExistsRequest,
  ExistsResponse,
  GetUserProfileRequest,
  GetUserProfileResponse,
  GetUserPreferencesRequest,
  GetUserPreferencesResponse,
} from "../useCases";

export interface UserServiceUseCases {
  createUC: UseCase<CreateUserRequest, CreateUserResponse>;
  authenticateUC: UseCase<AuthenticateUserRequest, AuthenticateUserResponse>;
  getUC: UseCase<GetUserRequest, GetUserResponse>;
  updateUC: UseCase<UpdateUserRequest, UpdateUserResponse>;
  deleteUC: UseCase<DeleteUserRequest, DeleteUserResponse>;
  findByEmailUC: UseCase<FindByEmailRequest, FindByEmailResponse>;
  findByGoogleIdUC: UseCase<FindByGoogleIdRequest, FindByGoogleIdResponse>;
  existsUC: UseCase<ExistsRequest, ExistsResponse>;
  getProfileUC: UseCase<GetUserProfileRequest, GetUserProfileResponse>;
  getPreferencesUC: UseCase<GetUserPreferencesRequest, GetUserPreferencesResponse>;
}
