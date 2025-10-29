import { AggregateID, AppServiceResponse, Message, UseCase } from '@shared';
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
} from '../useCases';
import { UserDto, UserProfileDto, UserPreferencesDto } from '../dtos';
import { IUserService } from './interfaces';
import { UserServiceUseCases } from './UserServiceUseCases';

export class UserService implements IUserService {
  constructor(private readonly ucs: UserServiceUseCases) {}

  async createUser(
    req: CreateUserRequest
  ): Promise<AppServiceResponse<{ id: AggregateID }> | Message> {
    const res = await this.ucs.createUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async authenticateUser(
    req: AuthenticateUserRequest
  ): Promise<AppServiceResponse<UserDto> | Message> {
    const res = await this.ucs.authenticateUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async getUser(
    req: GetUserRequest
  ): Promise<AppServiceResponse<UserDto> | Message> {
    const res = await this.ucs.getUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async updateUser(
    req: UpdateUserRequest
  ): Promise<AppServiceResponse<UserDto> | Message> {
    const res = await this.ucs.updateUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async deleteUser(
    req: DeleteUserRequest
  ): Promise<AppServiceResponse<boolean> | Message> {
    const res = await this.ucs.deleteUC.execute(req);
    if (res.isRight()) return { data: true };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async findByEmail(
    req: FindByEmailRequest
  ): Promise<AppServiceResponse<UserDto | null> | Message> {
    const res = await this.ucs.findByEmailUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async findByFirebaseId(
    req: FindByFirebaseIdRequest
  ): Promise<AppServiceResponse<UserDto | null> | Message> {
    const res = await this.ucs.findByFirebaseIdUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async exists(
    req: ExistsRequest
  ): Promise<AppServiceResponse<{ exists: boolean }> | Message> {
    const res = await this.ucs.existsUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async getUserProfile(
    req: GetUserProfileRequest
  ): Promise<AppServiceResponse<UserProfileDto | null> | Message> {
    const res = await this.ucs.getProfileUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async getUserPreferences(
    req: GetUserPreferencesRequest
  ): Promise<AppServiceResponse<UserPreferencesDto> | Message> {
    const res = await this.ucs.getPreferencesUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }
}
