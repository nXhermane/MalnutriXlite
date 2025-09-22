import { User, IUserRepository, UserFactory } from "@core/user";
import {
  UserService,
  CreateUserUseCase,
  GetUserUseCase,
  UpdateUserUseCase,
  DeleteUserUseCase,
  FindByEmailUseCase,
  FindByGoogleIdUseCase,
  AuthenticateUserUseCase,
  ExistsUseCase,
  GetUserProfileUseCase,
  GetUserPreferencesUseCase,
  UserMapper,
  CreateUserRequest,
  CreateUserResponse,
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
  AuthenticateUserRequest,
  AuthenticateUserResponse,
  ExistsRequest,
  ExistsResponse,
  GetUserProfileRequest,
  GetUserProfileResponse,
  GetUserPreferencesRequest,
  GetUserPreferencesResponse,
} from "@core/user/application";
import { IEventBus, InfrastructureMapper, ApplicationMapper, UseCase } from "@shared";
import {
  UserInfraMapper,
  UserRepositoryExpoImpl,
  users,
  StorageServiceExpoImpl,
  GoogleAuthAdapterExpoImpl,
} from "./infra";
import { IStorageService, IGoogleAuthAdapter } from "@core/user";
import { UserPersistenceDto } from "./infra";
import { UserDto } from "@core/user/application";
import { IndexedDBConnection, GenerateUUID, isWebEnv } from "../shared";
import { SQLiteDatabase } from "expo-sqlite";

export interface UserAcls {
  // Pour dépendances futures (Patient, MedicalRecord, etc.)
  // patientAcl?: PatientACL;
  // medicalRecordAcl?: MedicalRecordACL;
}

export class UserContext {
  private static instance: UserContext | null = null;
  private readonly dbConnection: IndexedDBConnection | null = null;
  private readonly expo: SQLiteDatabase | null = null;
  private readonly eventBus: IEventBus;
  private readonly userInfraMapper: InfrastructureMapper<User, UserPersistenceDto>;
  private readonly userRepository: IUserRepository;
  private readonly googleAuthAdapter: IGoogleAuthAdapter;
  private readonly infraService: IStorageService;

  // Application
  private readonly userAppMapper: ApplicationMapper<User, UserDto>;

  // Use Cases
  private readonly createUseCase: UseCase<CreateUserRequest, CreateUserResponse>;
  private readonly getUseCase: UseCase<GetUserRequest, GetUserResponse>;
  private readonly updateUseCase: UseCase<UpdateUserRequest, UpdateUserResponse>;
  private readonly deleteUseCase: UseCase<DeleteUserRequest, DeleteUserResponse>;
  private readonly findByEmailUseCase: UseCase<FindByEmailRequest, FindByEmailResponse>;
  private readonly findByGoogleIdUseCase: UseCase<FindByGoogleIdRequest, FindByGoogleIdResponse>;
  private readonly authenticateUseCase: UseCase<AuthenticateUserRequest, AuthenticateUserResponse>;
  private readonly existsUseCase: UseCase<ExistsRequest, ExistsResponse>;
  private readonly getProfileUseCase: UseCase<GetUserProfileRequest, GetUserProfileResponse>;
  private readonly getPreferencesUseCase: UseCase<GetUserPreferencesRequest, GetUserPreferencesResponse>;

  // ACLs (pour dépendances futures)
  private acls: UserAcls | undefined;

  // Services
  private readonly userService: UserService;
  private readonly userInfraService: IStorageService;

  private constructor(
    dbConnection: IndexedDBConnection | null,
    expo: SQLiteDatabase | null,
    eventBus: IEventBus,
    acls?: UserAcls
  ) {
    // Infrastructure
    if (isWebEnv() && dbConnection === null) {
      throw new Error(`The web db connection must be provided when isWebEnv`);
    }
    if (!isWebEnv() && expo === null) {
      throw new Error(
        `The expo db connection must be provided when is not a web env.`
      );
    }
    this.dbConnection = dbConnection;
    this.expo = expo;
    this.eventBus = eventBus;
    this.acls = acls;

    // Infrastructure Layer
    this.userInfraMapper = new UserInfraMapper();
    this.userRepository = new UserRepositoryExpoImpl(
      this.expo as SQLiteDatabase,
      this.userInfraMapper,
      users,
      this.eventBus
    );
    this.googleAuthAdapter = new GoogleAuthAdapterExpoImpl();
    this.infraService = new StorageServiceExpoImpl();

    // Application Layer
    this.userAppMapper = new UserMapper();

    // Use Cases
    this.createUseCase = new CreateUserUseCase(
      new GenerateUUID(),
      new UserFactory(new GenerateUUID()),
      this.userRepository
    );
    this.getUseCase = new GetUserUseCase(
      this.userRepository,
      this.userAppMapper
    );
    this.updateUseCase = new UpdateUserUseCase(this.userRepository, this.userAppMapper);
    this.deleteUseCase = new DeleteUserUseCase(this.userRepository);
    this.findByEmailUseCase = new FindByEmailUseCase(this.userRepository, this.userAppMapper);
    this.findByGoogleIdUseCase = new FindByGoogleIdUseCase(this.userRepository, this.userAppMapper);
    this.authenticateUseCase = new AuthenticateUserUseCase(
      this.userRepository,
      this.userAppMapper
    );
    this.existsUseCase = new ExistsUseCase(this.userRepository);
    this.getProfileUseCase = new GetUserProfileUseCase(this.userRepository);
    this.getPreferencesUseCase = new GetUserPreferencesUseCase(this.userRepository);

    // Services
    this.userService = new UserService({
      createUC: this.createUseCase,
      getUC: this.getUseCase,
      updateUC: this.updateUseCase,
      deleteUC: this.deleteUseCase,
      findByEmailUC: this.findByEmailUseCase,
      findByGoogleIdUC: this.findByGoogleIdUseCase,
      authenticateUC: this.authenticateUseCase,
      existsUC: this.existsUseCase,
      getProfileUC: this.getProfileUseCase,
      getPreferencesUC: this.getPreferencesUseCase,
    });

    this.userInfraService = this.infraService;
  }

  static init(
    dbConnection: IndexedDBConnection | null,
    expo: SQLiteDatabase | null,
    eventBus: IEventBus,
    acls?: UserAcls
  ) {
    if (!UserContext.instance) {
      this.instance = new UserContext(dbConnection, expo, eventBus, acls);
    }
    return UserContext.instance as UserContext;
  }

  // Méthode pour injecter des ACLs après l'initialisation (pour dépendances circulaires)
  setAcls(acls: UserAcls) {
    this.acls = acls;
    console.log("Set User acls after instantiation without acls");
  }

  // Exposition des services
  getService(): UserService {
    return this.userService;
  }

  getInfraService(): IStorageService {
    return this.userInfraService;
  }

  getGoogleAuthAdapter(): IGoogleAuthAdapter {
    return this.googleAuthAdapter;
  }

  dispose(): void {
    UserContext.instance = null;
  }
}
