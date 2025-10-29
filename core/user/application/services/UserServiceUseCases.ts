import { UseCase } from '@shared';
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
  ExistsRequest,
  ExistsResponse,
  GetUserProfileRequest,
  GetUserProfileResponse,
  GetUserPreferencesRequest,
  GetUserPreferencesResponse,
  FindByFirebaseIdRequest,
  FindByFirebaseIdResponse,
} from '../useCases';

export interface UserServiceUseCases {
  createUC: UseCase<CreateUserRequest, CreateUserResponse>;
  authenticateUC: UseCase<AuthenticateUserRequest, AuthenticateUserResponse>;
  getUC: UseCase<GetUserRequest, GetUserResponse>;
  updateUC: UseCase<UpdateUserRequest, UpdateUserResponse>;
  deleteUC: UseCase<DeleteUserRequest, DeleteUserResponse>;
  findByEmailUC: UseCase<FindByEmailRequest, FindByEmailResponse>;
  findByFirebaseIdUC: UseCase<
    FindByFirebaseIdRequest,
    FindByFirebaseIdResponse
  >;
  existsUC: UseCase<ExistsRequest, ExistsResponse>;
  getProfileUC: UseCase<GetUserProfileRequest, GetUserProfileResponse>;
  getPreferencesUC: UseCase<
    GetUserPreferencesRequest,
    GetUserPreferencesResponse
  >;
}
