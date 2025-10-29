import {
  ApplicationMapper,
  GenerateUniqueId,
  IEventBus,
  InfrastructureMapper,
  UseCase,
} from '@shared';

import {
  AddDataToMedicalRecordRequest,
  AddDataToMedicalRecordResponse,
  AddDataToMedicalRecordUseCase,
  CreateMedicalRecordRequest,
  CreateMedicalRecordResponse,
  CreateMedicalRecordUseCase,
  DeleteDataFromNextMedicalRecordRequest,
  DeleteDataFromNextMedicalRecordResponse,
  DeleteDataFromNextMedicalRecordUseCase,
  DeleteMedicalRecordRequest,
  DeleteMedicalRecordResponse,
  DeleteMedicalRecordUseCase,
  GetLatestValuesUntilDateRequest,
  GetLatestValuesUntilDateResponse,
  GetLatestValuesUntilDateUseCase,
  GetMedicalRecordRequest,
  GetMedicalRecordResponse,
  GetMedicalRecordUseCase,
  GetNormalizedAnthropometricDataRequest,
  GetNormalizedAnthropometricDataResponse,
  GetNormalizedAnthropometricDataUseCase,
  MedicalRecordDto,
  UpdateMedicalRecordRequest,
  UpdateMedicalRecordResponse,
  UpdateMedicalRecordUseCase,
} from '@core/medical_record/application/next';

import {
  MedicalRecordMapper,
  MedicalRecordService,
} from '@core/medical_record/application/next';

import { SQLiteDatabase } from 'expo-sqlite';
import { GenerateUUID, IndexedDBConnection, isWebEnv } from '../../shared';
import { ActionQueue } from '../../shared/sync/ActionQueue';
import { QueueStorageSQLite } from '../../shared/sync/QueueStorageSQLite';
import {
  MedicalRecordInfraMapper,
  MedicalRecordPersistenceDto,
  MedicalRecordRepositoryExpoImpl,
} from './infra';
import { next_medical_records } from './infra/repository.expo/db';
import {
  MedicalRecordSyncPortCloud,
  MedicalRecordSyncPortLocal,
} from './infra/sync';
import {
  INormalizeAnthropometricDataACL,
  INormalizeDataFieldResponseAcl,
  MeasurementValidationACL,
  MedicalRecord,
} from '@/core/medical_record/domain/next';
import { IAppetiteTestAppService } from '@/core/evaluation';
import {
  AfterPatientCreatedNextMedicalRecordHandler,
  AfterPatientDeletedNextMedicalRecordHandler,
} from '@/core/medical_record';

export interface NextMedicalRecordAcls {
  normalizeAnthropometricDataACL: INormalizeAnthropometricDataACL;
  normalizeDataFieldResponseACL: INormalizeDataFieldResponseAcl;
  measurementValidationACL: MeasurementValidationACL;
  evaluateAppetiteTestService: IAppetiteTestAppService;
}

export class NextMedicalRecordContext {
  private static instance: NextMedicalRecordContext | null = null;
  private readonly dbConnection: IndexedDBConnection | null;
  private readonly expo: SQLiteDatabase | null;
  private readonly idGenerator: GenerateUniqueId;
  private readonly eventBus: IEventBus;

  // Infra Mappers
  private readonly infraMapper: InfrastructureMapper<
    MedicalRecord,
    MedicalRecordPersistenceDto
  >;

  // Repos
  private readonly repository: MedicalRecordRepositoryExpoImpl;

  // App Mappers
  private readonly appMapper: ApplicationMapper<
    MedicalRecord,
    MedicalRecordDto
  >;

  // UseCases
  private createMedicalRecordUC: UseCase<
    CreateMedicalRecordRequest,
    CreateMedicalRecordResponse
  >;
  private readonly getMedicalRecordUC: UseCase<
    GetMedicalRecordRequest,
    GetMedicalRecordResponse
  >;
  private updateMedicalRecordUC: UseCase<
    UpdateMedicalRecordRequest,
    UpdateMedicalRecordResponse
  >;
  private readonly deleteMedicalRecordUC: UseCase<
    DeleteMedicalRecordRequest,
    DeleteMedicalRecordResponse
  >;
  private addDataToMedicalRecordUC: UseCase<
    AddDataToMedicalRecordRequest,
    AddDataToMedicalRecordResponse
  >;
  private deleteDataFromNextMedicalRecordUC: UseCase<
    DeleteDataFromNextMedicalRecordRequest,
    DeleteDataFromNextMedicalRecordResponse
  >;
  private getNormalizeAnthropometricDataUC: UseCase<
    GetNormalizedAnthropometricDataRequest,
    GetNormalizedAnthropometricDataResponse
  >;
  private getLatestValuesUntilDateUC: UseCase<
    GetLatestValuesUntilDateRequest,
    GetLatestValuesUntilDateResponse
  >;

  // ACL
  private acls: NextMedicalRecordAcls | undefined;

  // App services
  private medicalRecordAppService: MedicalRecordService;
  private readonly afterPatientCreatedHandler: AfterPatientCreatedNextMedicalRecordHandler;
  private readonly afterPatientDeletedHandler: AfterPatientDeletedNextMedicalRecordHandler;
  // Sync Ports
  private readonly medicalRecordSyncPorts: {
    local: MedicalRecordSyncPortLocal;
    cloud: MedicalRecordSyncPortCloud;
  };

  private constructor(
    dbConnection: IndexedDBConnection | null,
    expo: SQLiteDatabase | null,
    eventBus: IEventBus,
    acls?: NextMedicalRecordAcls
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

    this.infraMapper = new MedicalRecordInfraMapper();
    this.repository = new MedicalRecordRepositoryExpoImpl(
      this.expo as SQLiteDatabase,
      this.infraMapper,
      next_medical_records,
      this.eventBus,
      ActionQueue.getInstance(
        new QueueStorageSQLite(this.expo as SQLiteDatabase)
      )
    );
    this.idGenerator = new GenerateUUID();

    // Application
    this.appMapper = new MedicalRecordMapper();
    this.createMedicalRecordUC = new CreateMedicalRecordUseCase(
      this.idGenerator,
      this.repository,
      this.appMapper
    );
    this.getMedicalRecordUC = new GetMedicalRecordUseCase(
      this.repository,
      this.appMapper
    );
    this.updateMedicalRecordUC = new UpdateMedicalRecordUseCase(
      this.repository
    );
    this.addDataToMedicalRecordUC = new AddDataToMedicalRecordUseCase(
      this.repository,
      this.acls?.measurementValidationACL!,
      this.idGenerator
    );
    this.deleteDataFromNextMedicalRecordUC =
      new DeleteDataFromNextMedicalRecordUseCase(this.repository);
    this.deleteMedicalRecordUC = new DeleteMedicalRecordUseCase(
      this.repository
    );
    this.getNormalizeAnthropometricDataUC =
      new GetNormalizedAnthropometricDataUseCase(
        this.repository,
        this.acls?.normalizeAnthropometricDataACL!
      );
    this.getLatestValuesUntilDateUC = new GetLatestValuesUntilDateUseCase(
      this.repository,
      this.acls?.normalizeAnthropometricDataACL!,
      this.acls?.normalizeDataFieldResponseACL!,
      this.acls?.evaluateAppetiteTestService!
    );
    // Subscribers
    this.afterPatientCreatedHandler =
      new AfterPatientCreatedNextMedicalRecordHandler(
        this.createMedicalRecordUC
      );
    this.afterPatientDeletedHandler =
      new AfterPatientDeletedNextMedicalRecordHandler(
        this.deleteMedicalRecordUC
      );
    this.eventBus.subscribe(this.afterPatientCreatedHandler);
    this.eventBus.subscribe(this.afterPatientDeletedHandler);

    this.medicalRecordAppService = new MedicalRecordService({
      addDataUC: this.addDataToMedicalRecordUC,
      createUC: this.createMedicalRecordUC,
      deleteUC: this.deleteMedicalRecordUC,
      deleteDataUC: this.deleteDataFromNextMedicalRecordUC,
      getUC: this.getMedicalRecordUC,
      updateUC: this.updateMedicalRecordUC,
      getNormalizeAnthropDataUC: this.getNormalizeAnthropometricDataUC,
      getLatestValuesUntilDate: this.getLatestValuesUntilDateUC,
    });

    // Sync Ports (only for mobile/expo environment)
    if (!isWebEnv() && this.expo) {
      this.medicalRecordSyncPorts = {
        local: new MedicalRecordSyncPortLocal(this.expo),
        cloud: new MedicalRecordSyncPortCloud(),
      };
    } else {
      // For web environment, we could implement web-specific sync ports later
      throw new Error('Sync ports are not yet implemented for web environment');
    }
  }

  static init(
    dbConnection: IndexedDBConnection | null,
    expo: SQLiteDatabase | null,
    eventBus: IEventBus
  ) {
    if (!this.instance) {
      this.instance = new NextMedicalRecordContext(
        dbConnection,
        expo,
        eventBus
      );
    }
    return this.instance as NextMedicalRecordContext;
  }

  setAcls(acls: NextMedicalRecordAcls) {
    this.acls = acls;
    console.log('Set NextMedicalRecord acls after instantiation without acls');
    this.addDataToMedicalRecordUC = new AddDataToMedicalRecordUseCase(
      this.repository,
      acls.measurementValidationACL,
      this.idGenerator
    );
    this.getNormalizeAnthropometricDataUC =
      new GetNormalizedAnthropometricDataUseCase(
        this.repository,
        acls.normalizeAnthropometricDataACL
      );
    this.getLatestValuesUntilDateUC = new GetLatestValuesUntilDateUseCase(
      this.repository,
      acls.normalizeAnthropometricDataACL,
      acls.normalizeDataFieldResponseACL,
      acls.evaluateAppetiteTestService
    );

    this.medicalRecordAppService = new MedicalRecordService({
      addDataUC: this.addDataToMedicalRecordUC,
      createUC: this.createMedicalRecordUC,
      deleteUC: this.deleteMedicalRecordUC,
      deleteDataUC: this.deleteDataFromNextMedicalRecordUC,
      getUC: this.getMedicalRecordUC,
      updateUC: this.updateMedicalRecordUC,
      getNormalizeAnthropDataUC: this.getNormalizeAnthropometricDataUC,
      getLatestValuesUntilDate: this.getLatestValuesUntilDateUC,
    });
  }

  getService(): MedicalRecordService {
    return this.medicalRecordAppService;
  }

  getSyncPorts(): {
    local: MedicalRecordSyncPortLocal;
    cloud: MedicalRecordSyncPortCloud;
  } {
    return this.medicalRecordSyncPorts;
  }

  dispose(): void {
    NextMedicalRecordContext.instance = null;
  }
}
