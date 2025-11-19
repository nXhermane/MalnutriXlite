import {
  ApplicationMapper,
  GenerateUniqueId,
  IEventBus,
  InfrastructureMapper,
  UseCase,
} from '@shared';
import {
  CarePhaseRefMapper,
  CarePhaseReference,
  ComplicationMapper,
  NextMedicinesMapper,
  NextMedicinesUseCases,
  NextMilkMapper,
  NextMilkUseCases,
  NextNutritionCare,
  NextNutritionCareAppService,
  NextNutritionalProductMapper,
  NextNutritionalProductUseCases,
  NextOrientationUseCases,
} from '@core/nutrition_care';
import { CarePhaseReferenceDto } from '@/core/nutrition_care/application/dtos/carePhase';
import { NextOrientationAppMapper } from '@/core/nutrition_care/application/mappers/next';
import { SQLiteDatabase } from 'expo-sqlite';
import { GenerateUUID } from '../shared';
import {
  NextNutritionCareInfra,
  NextNutritionCareInfraMapper,
  NextNutritionCareRepoExpo,
  next_medicines,
  next_milks,
  next_nutritional_products,
  next_orientation_references,
} from './infra';
import { drizzle } from 'drizzle-orm/expo-sqlite';



export class NutritionCareContext {
  private static instance: NutritionCareContext | null = null;
  private readonly expo: SQLiteDatabase | null;
  private readonly idGenerator: GenerateUniqueId;
  private readonly eventBus: IEventBus;

  // Infra Mappers
  private readonly nextMedicineInfraMapper: InfrastructureMapper<
    NextNutritionCare.Medicine,
    NextNutritionCareInfra.MedicinePersistenceDto
  >;
  private readonly nextNutritionalProductInfraMapper: InfrastructureMapper<
    NextNutritionCare.NutritionalProduct,
    NextNutritionCareInfra.NutritionalProductPersistenceDto
  >;
  private readonly nextMilkInfraMapper: InfrastructureMapper<
    NextNutritionCare.Milk,
    NextNutritionCareInfra.MilkPersistenceDto
  >;
  private readonly nextOrientationRefInfraMapper: InfrastructureMapper<
    NextNutritionCare.OrientationReference,
    NextNutritionCareInfra.OrientationReferencePersistenceDto
  >;

  // Repositories
  private readonly nextMedicineRepo: NextNutritionCare.MedicineRepository;
  private readonly nextNutritionalProductRepo: NextNutritionCare.NutritionalProductRepository;
  private readonly nextMilkRepo: NextNutritionCare.MilkRepository;
  private readonly nextOrientationRefRepo: NextNutritionCare.OrientationReferenceRepository;
  // Next domain services
  private nextMedicineService: NextNutritionCare.IMedicationDosageCalculator;
  private nextNutritionalProductService: NextNutritionCare.INutritionalProductAdvisorService;
  private nextNutritionalProductAdvisorService: NextNutritionCare.INutritionalProductAdvisorService;
  private nextOrientationService: NextNutritionCare.IOrientationService;

  // Domain Factories

  // Application Mappers
  private readonly complicationAppMapper: ComplicationMapper;
  private readonly nextMedicineAppMapper: NextMedicinesMapper.MedicineMapper;
  private readonly nextMedicineDosageResultAppMapper: NextMedicinesMapper.MedicationDosageResultMapper;
  private readonly nextOrientationAppMapper: NextOrientationAppMapper.OrientationReferenceMapper;
  private readonly carePhaseReferenceAppMapper: ApplicationMapper<
    CarePhaseReference,
    CarePhaseReferenceDto
  >;
  // Next module app mappers
  private readonly nextNutritionalProductAppMapper: NextNutritionalProductMapper.NutritionalProductMapper;
  private readonly nextNutritionalProductDosageAppMapper: NextNutritionalProductMapper.NutritionalProductDosageMapper;
  private readonly nextMilkAppMapper: NextMilkMapper.MilkMapper;
  // Next core app mappers
 
  // Use Cases
  private readonly nextCreateMedicineUC: UseCase<
    NextMedicinesUseCases.CreateMedicineRequest,
    NextMedicinesUseCases.CreateMedicineResponse
  >;
  private readonly nextGetMedicineUC: UseCase<
    NextMedicinesUseCases.GetMedicineRequest,
    NextMedicinesUseCases.GetMedicineResponse
  >;
  private readonly nextGetMedicineDosageUC: UseCase<
    NextMedicinesUseCases.GetMedicineDosageRequest,
    NextMedicinesUseCases.GetMedicineDosageResponse
  >;
  // Next module use cases
  private readonly nextCreateNutritionalProductUC: UseCase<
    NextNutritionalProductUseCases.CreateNutritionalProductRequest,
    NextNutritionalProductUseCases.CreateNutritionalProductResponse
  >;
  private readonly nextGetNutritionalProductUC: UseCase<
    NextNutritionalProductUseCases.GetNutritionalProductRequest,
    NextNutritionalProductUseCases.GetNutritionalProductResponse
  >;
  private readonly nextEvaluateNutritionalProductUC: UseCase<
    NextNutritionalProductUseCases.EvaluateNutritionalProductRequest,
    NextNutritionalProductUseCases.EvaluateNutritionalProductResponse
  >;
  private readonly nextGetNutritionalProductDosageUC: UseCase<
    NextNutritionalProductUseCases.GetNutritionalProductDosageRequest,
    NextNutritionalProductUseCases.GetNutritionalProductDosageResponse
  >;
  private readonly nextCreateMilkUC: UseCase<
    NextMilkUseCases.CreateMilkRequest,
    NextMilkUseCases.CreateMilkResponse
  >;
  private readonly nextGetMilkUC: UseCase<
    NextMilkUseCases.GetMilkRequest,
    NextMilkUseCases.GetMilkResponse
  >;
  private readonly nextCreateOrientationRefUC: UseCase<
    NextOrientationUseCases.CreateOrientationReferenceRequest,
    NextOrientationUseCases.CreateOrientationReferenceResponse
  >;
  private readonly nextUpdateOrientationRefUC: UseCase<
    NextOrientationUseCases.UpdateOrientationReferenceRequest,
    NextOrientationUseCases.UpdateOrientationReferenceResponse
  >;
  private readonly nextGetOrientationRefUC: UseCase<
    NextOrientationUseCases.GetOrientationReferenceRequest,
    NextOrientationUseCases.GetOrientationReferenceResponse
  >;
  private readonly nextOrientUC: UseCase<
    NextOrientationUseCases.OrientRequest,
    NextOrientationUseCases.OrientResponse
  >;
  // Next Core UseCases ...
  // Application Service
  private readonly nextMedicineAppService: NextNutritionCareAppService.IMedicineAppService;
  // Next module app services
  private readonly nextNutritionalProductAppService: NextNutritionCareAppService.NutritionalProductService;
  private readonly nextMilkAppService: NextNutritionCareAppService.MilkService;
  private readonly nextOrientationAppService: NextNutritionCareAppService.OrientationService;

  private constructor(
    expo: SQLiteDatabase | null,
    eventBus: IEventBus
  ) {
    this.expo = expo;
    this.idGenerator = new GenerateUUID();
    this.eventBus = eventBus;

    // ACL
   
    this.nextMedicineInfraMapper =
      new NextNutritionCareInfraMapper.MedicineInfraMapper();
    this.nextNutritionalProductInfraMapper =
      new NextNutritionCareInfraMapper.NutritionalProductInfraMapper();
    this.nextMilkInfraMapper =
      new NextNutritionCareInfraMapper.MilkInfraMapper();
    this.nextOrientationRefInfraMapper =
      new NextNutritionCareInfraMapper.OrientationReferenceInfraMapper();
    // Repositories
    this.nextMedicineRepo = new NextNutritionCareRepoExpo.MedicineRepositoryExpo(
          this.expo as SQLiteDatabase,
          this.nextMedicineInfraMapper,
          next_medicines,
          this.eventBus
        );
    // Next module repositories
    this.nextNutritionalProductRepo = new NextNutritionCareRepoExpo.NutritionalProductRepositoryExpoImpl(
          this.expo as SQLiteDatabase,
          this.nextNutritionalProductInfraMapper,
          next_nutritional_products,
          this.eventBus
        );
    this.nextMilkRepo = new NextNutritionCareRepoExpo.MilkRepositoryExpo(
          this.expo as SQLiteDatabase,
          this.nextMilkInfraMapper,
          next_milks,
          this.eventBus
        );
    this.nextOrientationRefRepo = new NextNutritionCareRepoExpo.OrientationReferenceRepositoryExpo(
          this.expo as SQLiteDatabase,
          this.nextOrientationRefInfraMapper,
          next_orientation_references,
          this.eventBus
        );
    // Next module services
    this.nextMedicineService = new NextNutritionCare.MedicationDosageCalculator(
      this.nextMedicineRepo
    );
    this.nextNutritionalProductService =
      new NextNutritionCare.NutritionalProductAdvisorService(
        this.nextNutritionalProductRepo
      );
    this.nextNutritionalProductAdvisorService =
      new NextNutritionCare.NutritionalProductAdvisorService(
        this.nextNutritionalProductRepo
      );
    this.nextOrientationService = new NextNutritionCare.OrientationService(
      this.nextOrientationRefRepo
    );
    // Domain Services
    // Application Mappers
    this.complicationAppMapper = new ComplicationMapper();
    this.nextMedicineAppMapper = new NextMedicinesMapper.MedicineMapper();
    this.nextMedicineDosageResultAppMapper =
      new NextMedicinesMapper.MedicationDosageResultMapper();
    this.carePhaseReferenceAppMapper = new CarePhaseRefMapper();
    // Next module app mappers
    this.nextNutritionalProductAppMapper =
      new NextNutritionalProductMapper.NutritionalProductMapper();
    this.nextNutritionalProductDosageAppMapper =
      new NextNutritionalProductMapper.NutritionalProductDosageMapper();
    this.nextMilkAppMapper = new NextMilkMapper.MilkMapper();
    this.nextOrientationAppMapper =
      new NextOrientationAppMapper.OrientationReferenceMapper();

    // Use Cases
    // Medicine use cases
    this.nextCreateMedicineUC = new NextMedicinesUseCases.CreateMedicineUseCase(
      this.idGenerator,
      this.nextMedicineRepo
    );
    this.nextGetMedicineUC = new NextMedicinesUseCases.GetMedicineUseCase(
      this.nextMedicineRepo,
      this.nextMedicineAppMapper
    );
    this.nextGetMedicineDosageUC =
      new NextMedicinesUseCases.GetMedicineDosageUseCase(
        this.nextMedicineService,
        this.nextMedicineDosageResultAppMapper
      );

    // Next nutritional product use cases
    this.nextCreateNutritionalProductUC =
      new NextNutritionalProductUseCases.CreateNutritionalProductUseCase(
        this.idGenerator,
        this.nextNutritionalProductRepo
      );
    this.nextGetNutritionalProductUC =
      new NextNutritionalProductUseCases.GetNutritionalProductUseCase(
        this.nextNutritionalProductRepo,
        this.nextNutritionalProductAppMapper
      );
    this.nextEvaluateNutritionalProductUC =
      new NextNutritionalProductUseCases.EvaluateNutritionalProductUseCase(
        this.nextNutritionalProductService,
        this.nextNutritionalProductDosageAppMapper
      );
    this.nextGetNutritionalProductDosageUC =
      new NextNutritionalProductUseCases.GetNutritionalProductDosageUseCase(
        this.nextNutritionalProductAdvisorService,
        this.nextNutritionalProductDosageAppMapper
      );

    // Next milk use cases
    this.nextCreateMilkUC = new NextMilkUseCases.CreateMilkUseCase(
      this.idGenerator,
      this.nextMilkRepo
    );
    this.nextGetMilkUC = new NextMilkUseCases.GetMilkUseCase(
      this.nextMilkRepo,
      this.nextMilkAppMapper
    );

    // Next orientation use cases
    this.nextCreateOrientationRefUC =
      new NextOrientationUseCases.CreateOrientationReferenceUseCase(
        this.idGenerator,
        this.nextOrientationRefRepo
      );
    this.nextUpdateOrientationRefUC =
      new NextOrientationUseCases.UpdateOrientationReferenceUseCase(
        this.nextOrientationRefRepo,
        this.nextOrientationAppMapper
      );
    this.nextGetOrientationRefUC =
      new NextOrientationUseCases.GetOrientationReferenceUseCase(
        this.nextOrientationRefRepo,
        this.nextOrientationAppMapper
      );
    this.nextOrientUC = new NextOrientationUseCases.OrientUseCase(
      this.nextOrientationService
    );


    // Application Service
    this.nextMedicineAppService =
      new NextNutritionCareAppService.MedicineAppService({
        createUC: this.nextCreateMedicineUC,
        getDosageUC: this.nextGetMedicineDosageUC,
        getUC: this.nextGetMedicineUC,
      });
    // Next module app services
    this.nextNutritionalProductAppService =
      new NextNutritionCareAppService.NutritionalProductService({
        createNutritionalProductUC: this.nextCreateNutritionalProductUC,
        getNutritionalProductUC: this.nextGetNutritionalProductUC,
        evaluateNutritionalProductUC: this.nextEvaluateNutritionalProductUC,
        getNutritionalProductDosageUC: this.nextGetNutritionalProductDosageUC,
      });
    this.nextMilkAppService = new NextNutritionCareAppService.MilkService({
      createMilkUC: this.nextCreateMilkUC,
      getMilkUC: this.nextGetMilkUC,
    });
    this.nextOrientationAppService =
      new NextNutritionCareAppService.OrientationService({
        createOrientationReferenceUC: this.nextCreateOrientationRefUC,
        getOrientationReferenceUC: this.nextGetOrientationRefUC,
        updateOrientationReferenceUC: this.nextUpdateOrientationRefUC,
        orientUC: this.nextOrientUC,
      })
  }

  static init(
    expo: SQLiteDatabase | null,
    eventBus: IEventBus
  ) {
    if (!NutritionCareContext.instance) {
      this.instance = new NutritionCareContext( expo, eventBus);
    }
    return this.instance as NutritionCareContext;
  }



  getNextMedicineService(): NextNutritionCareAppService.IMedicineAppService {
    return this.nextMedicineAppService;
  }

  // Next module app service getters (only application services are exposed)
  getNextNutritionalProductAppService(): NextNutritionCareAppService.NutritionalProductService {
    return this.nextNutritionalProductAppService;
  }

  getNextMilkAppService(): NextNutritionCareAppService.MilkService {
    return this.nextMilkAppService;
  }

  getNextOrientationAppService(): NextNutritionCareAppService.OrientationService {
    return this.nextOrientationAppService;
  }
  // Méthode existante de nettoyage
  dispose(): void {
    NutritionCareContext.instance = null;
  }

  async reset() {
     const db = drizzle(this.expo as SQLiteDatabase)
     db.transaction(async (tx) => {
      await this.nextMedicineRepo.reset(tx);
      await this.nextNutritionalProductRepo.reset(tx);
      await this.nextMilkRepo.reset(tx);
      await this.nextOrientationRefRepo.reset(tx);
     })
  }
}
