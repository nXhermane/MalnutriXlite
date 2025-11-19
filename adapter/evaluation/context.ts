import {
  AgeBasedStrategy,
  AnthroComputingHelper,
  AnthropometricMeasure,
  AnthropometricMeasureDto,
  AnthropometricMeasureMapper,
  AnthropometricMeasureRepository,
  AnthropometricMeasureService,
  AnthropometricValidationService,
  AnthropometricVariableGeneratorService,
  AppetiteTestAppService,
  AppetiteTestRef,
  AppetiteTestRefDto,
  AppetiteTestReferenceMapper,
  AppetiteTestRefRepository,
  AppetiteTestService,
  BiochemicalReference,
  BiochemicalReferenceDto,
  BiochemicalReferenceMapper,
  BiochemicalReferenceRepository,
  BiochemicalReferenceService,
  BiologicalAnalysisAppService,
  BiologicalInterpretationService,
  BiologicalValidationService,
  BiologicalVariableGeneratorService,
  CalculateAllAvailableGrowthIndicatorValueRequest,
  CalculateAllAvailableGrowthIndicatorValueResponse,
  CalculateAllAvailableGrowthIndicatorValueUseCase,
  CalculateGrowthIndicatorValueRequest,
  CalculateGrowthIndicatorValueResponse,
  CalculateGrowthIndicatorValueUseCase,
  CreateAnthropometricMeasureRequest,
  CreateAnthropometricMeasureResponse,
  CreateAnthropometricMeasureUseCase,
  CreateAppetiteTestRequest,
  CreateAppetiteTestResponse,
  CreateAppetiteTestUseCase,
  CreateBiochemicalReferenceRequest,
  CreateBiochemicalReferenceResponse,
  CreateBiochemicalReferenceUseCase,
  CreateDataFieldRefRequest,
  CreateDataFieldRefResponse,
  CreateDataFieldRefUseCase,
  CreateFormulaFieldReferenceRequest,
  CreateFormulaFieldReferenceResponse,
  CreateFormulaFieldReferenceUseCase,
  CreateGrowthReferenceChartRequest,
  CreateGrowthReferenceChartResponse,
  CreateGrowthReferenceChartUseCase,
  CreateGrowthReferenceTableRequest,
  CreateGrowthReferenceTableResponse,
  CreateGrowthReferenceTableUseCase,
  CreateIndicatorRequest,
  CreateIndicatorResponse,
  CreateIndicatorUseCase,
  CreateNextNutritionalAssessmentResultProps,
  DataFieldReference,
  DataFieldReferenceDto,
  DataFieldReferenceMapper,
  DataFieldReferenceRepository,
  DataFieldReferenceService,
  DataFieldValidationService,
  DeleteAnthropometricMeasureRequest,
  DeleteAnthropometricMeasureResponse,
  DeleteAnthropometricMeasureUseCase,
  DeleteBiochemicalReferenceRequest,
  DeleteBiochemicalReferenceResponse,
  DeleteBiochemicalReferenceUseCase,
  DeleteGrowthReferenceChartRequest,
  DeleteGrowthReferenceChartResponse,
  DeleteGrowthReferenceChartUseCase,
  DeleteGrowthReferenceTableRequest,
  DeleteGrowthReferenceTableResponse,
  DeleteGrowthReferenceTableUseCase,
  DeleteIndicatorRequest,
  DeleteIndicatorResponse,
  DeleteIndicatorUseCase,
  EvaluateAppetiteRequest,
  EvaluateAppetiteResponse,
  EvaluateAppetiteUseCase,
  FormulaFieldReference,
  FormulaFieldReferenceDto,
  FormulaFieldReferenceMapper,
  FormulaFieldReferenceService,
  FormulaFieldRefrenceRepo,
  GetAnthropometricMeasureRequest,
  GetAnthropometricMeasureResponse,
  GetAnthropometricMeasureUseCase,
  GetAppetiteTestRequest,
  GetAppetiteTestResponse,
  GetAppetiteTestUseCase,
  GetBiochemicalReferenceRequest,
  GetBiochemicalReferenceResponse,
  GetBiochemicalReferenceUseCase,
  GetDataFieldRefRequest,
  GetDataFieldRefResponse,
  GetDataFieldRefUseCase,
  GetFormulaFieldReferenceRequest,
  GetFormulaFieldReferenceResponse,
  GetFormulaFieldReferenceUseCase,
  GetGrowthReferenceChartRequest,
  GetGrowthReferenceChartResponse,
  GetGrowthReferenceChartUseCase,
  GetGrowthReferenceTableRequest,
  GetGrowthReferenceTableResponse,
  GetGrowthReferenceTableUseCase,
  GetIndicatorRequest,
  GetIndicatorResponse,
  GetIndicatorUseCase,
  GrowthIndicatorService,
  GrowthIndicatorValueAppService,
  GrowthReferenceChart,
  GrowthReferenceChartDto,
  GrowthReferenceChartMapper,
  GrowthReferenceChartRepository,
  GrowthReferenceChartService,
  GrowthReferenceSelectionService,
  GrowthReferenceTable,
  GrowthReferenceTableDto,
  GrowthReferenceTableMapper,
  GrowthReferenceTableRepository,
  GrowthReferenceTableService,
  IAnthropometricMeasureService,
  IAnthropometricValidationService,
  IAnthropometricVariableGeneratorService,
  IAppetiteTestAppService,
  IAppetiteTestService,
  IBiochemicalReferenceService,
  IBiologicalAnalysisAppService,
  IBiologicalInterpretationService,
  IBiologicalValidationService,
  IBiologicalVariableGeneratorService,
  IDataFieldReferenceService,
  IFormulaFieldReferenceService,
  IGrowthIndicatorService,
  IGrowthIndicatorValueAppService,
  IGrowthReferenceChartService,
  IGrowthReferenceTableService,
  IIndicatorService,
  Indicator,
  IndicatorDto,
  IndicatorMapper,
  IndicatorRepository,
  IndicatorService,
  INextNutritionalAssessmentService,
  INormalizeAnthropometricDataService,
  INormalizeDataAppService,
  INormalizeDataFieldResponseService,
  INutritionalDiagnosticService,
  IReferenceSelectionService,
  IZScoreCalculationService,
  IZScoreInterpretationService,
  LenheiBasedStrategy,
  MakeBiologicalInterpretationRequest,
  MakeBiologicalInterpretationResponse,
  MakeBiologicalInterpretationUseCase,
  MakeNextIndependentDiagnosticRequest,
  MakeNextIndependentDiagnosticResponse,
  MakeNextIndependentDiagnosticUseCase,
  NextClinicalAppServices,
  NextClinicalDomain,
  NextClinicalDtos,
  NextMappers,
  NextNutritionalAssessmentResult,
  NextNutritionalAssessmentResultFactory,
  NextNutritionalAssessmentResultMapper,
  NormalizeAndFillDefaultDataFieldResponseRequest,
  NormalizeAndFillDefaultDataFieldResponseResponse,
  NormalizeAndFillDefaultDataFieldResponseUseCase,
  NormalizeAnthropometricDataRequest,
  NormalizeAnthropometricDataResponse,
  NormalizeAnthropometricDataService,
  NormalizeAnthropometricDataUseCase,
  NormalizeDataAppService,
  NormalizeDataFieldResponseService,
  NutritionalDiagnosticService,
  TableBasedStrategy,
  UnitAcl,
  UpdateAnthropometricMeasureRequest,
  UpdateAnthropometricMeasureResponse,
  UpdateAnthropometricMeasureUseCase,
  UpdateBiochemicalReferenceRequest,
  UpdateBiochemicalReferenceResponse,
  UpdateBiochemicalReferenceUseCase,
  UpdateGrowthReferenceChartRequest,
  UpdateGrowthReferenceChartResponse,
  UpdateGrowthReferenceChartUseCase,
  UpdateGrowthReferenceTableRequest,
  UpdateGrowthReferenceTableResponse,
  UpdateGrowthReferenceTableUseCase,
  UpdateIndicatorRequest,
  UpdateIndicatorResponse,
  UpdateIndicatorUseCase,
  ValidateDataFieldResponseRequest,
  ValidateDataFieldResponseResponse,
  ValidateDataFieldResponseUseCase,
  ZScoreCalculationService,
  ZScoreInterpretationService,
  INextDiagnosticRuleAppService,
  NextDiagnosticRuleAppService,
} from '@/core/evaluation';
import { DiagnosticEvaluator, IDiagnosticEvaluator, DiagnosticRule as NextDiagnosticRule, DiagnosticRuleRepository as NextDiagnosticRuleRepo } from '@/core/evaluation/domain/diagnostic_rule';
import { CreateDiagnosticRuleRequest as NextCreateDiagnosticRuleRequest, CreateDiagnosticRuleResponse as NextCreateDiagnosticRuleResponse, CreateDiagnosticRuleUseCase as NextCreateDiagnosticRuleUseCase, GetDiagnosticRuleRequest as NextGetDiagnosticRuleRequest, GetDiagnosticRuleResponse as NextGetDiagnosticRuleResponse, GetDiagnosticRuleUseCase as NextGetDiagnosticRuleUseCase } from '@/core/evaluation/application/useCases/diagnostic_rule';
import { DiagnosticRuleDto as NextDiagnosticRuleDto } from '@/core/evaluation/application/dtos/diagnostic_rule';
import { DiagnosticRuleMapper as NextDiagnosticRuleAppMapper } from '@/core/evaluation/application/mappers/diagnostic_rule';
import {
  NextNutritionalAssessmentService,
} from '@/core/evaluation/domain/core/services';
import {
  UnitACLImpl,
} from '@core/sharedAcl';
import {
  ApplicationMapper,
  Factory,
  GenerateUniqueId,
  IEventBus,
  InfrastructureMapper,
  UseCase,
} from '@shared';
import { UnitContext } from '../units/context';
import {
  AnthropometricMeasurePersistenceDto,
  BiochemicalReferencePersistenceDto,
  FormulaFieldReferencePersistenceDto,
  GrowthReferenceChartPersistenceDto,
  GrowthReferenceTablePersistenceDto,
  IndicatorPersistenceDto,
  NextDiagnosticRuleDtos,
} from './infra/dtos';
import {
  AnthropometricMeasureInfraMapper,
  AppetiteTestInfraMapper,
  BiochemicalReferenceInfraMapper,
  DataFieldReferenceInfraMapper,
  FormulaFieldReferenceInfraMapper,
  GrowthReferenceChartInfraMapper,
  GrowthReferenceTableInfraMapper,
  IndicatorInfraMapper,
  NextClinicalInfraMappers,
  NextDiagnosticRuleInfraMappers,
} from './infra/mappers';

import {
  next_diagnostic_rule,
} from './infra/repository.expo/db';

import { NextClinicalUseCase } from '@/core/evaluation/application/useCases/next';
import { SQLiteDatabase } from 'expo-sqlite';
import { GenerateUUID } from '../shared';
import {
  anthropometric_measures,
  AnthropometricMeasureRepositoryExpoImpl,
  AppetiteTestReferencePersistenceDto,
  AppetiteTestRefRepositoryExpoImpl,
  biochemical_references,
  BiochemicalReferenceRepositoryExpoImpl,
  data_field_references,
  DataFieldReferencePersistenceDto,
  DataFieldRepositoryExpoImpl,
  formula_field_references,
  FormulaFieldReferenceExpoRepo,
  growth_reference_charts,
  growth_reference_tables,
  GrowthReferenceChartRepositoryExpoImpl,
  GrowthReferenceTableRepositoryExpoImpl,
  IndicatorRepositoryExpoImpl,
  indicators,
  next_appetite_test_references,
  next_clinical_sign_references,
  NextClinicalInfraDtos,
  NextClinicalInfraRepo,
  NextDiagnosticRuleInfraRepo,
  nutritional_risk_factors,
} from './infra';
import { drizzle } from 'drizzle-orm/expo-sqlite';


export class EvaluationContext {
  private static instance: EvaluationContext | null = null;
  private readonly expo: SQLiteDatabase | null;
  private readonly idGenerator: GenerateUniqueId;
  private readonly eventBus: IEventBus;

  // Mappers Infra
  private readonly anthroMeasureInfraMapper: InfrastructureMapper<
    AnthropometricMeasure,
    AnthropometricMeasurePersistenceDto
  >;
  private readonly indicatorInfraMapper: InfrastructureMapper<
    Indicator,
    IndicatorPersistenceDto
  >;
  private readonly growthRefTableInfraMapper: InfrastructureMapper<
    GrowthReferenceTable,
    GrowthReferenceTablePersistenceDto
  >;
  private readonly growthRefChartInfraMapper: InfrastructureMapper<
    GrowthReferenceChart,
    GrowthReferenceChartPersistenceDto
  >;
  private readonly biochemicalRefInfraMapper: InfrastructureMapper<
    BiochemicalReference,
    BiochemicalReferencePersistenceDto
  >;
  private readonly dataFieldRefInfraMapper: InfrastructureMapper<
    DataFieldReference,
    DataFieldReferencePersistenceDto
  >;
  private readonly formulaFieldRefInfraMapper: InfrastructureMapper<
    FormulaFieldReference,
    FormulaFieldReferencePersistenceDto
  >;

  private readonly nextClinicalSignRefInfraMapper: InfrastructureMapper<
    NextClinicalDomain.ClinicalSignReference,
    NextClinicalInfraDtos.ClinicalSignReferencePersistenceDto
  >;
  private readonly nextNutritionalRiskFactorInfraMapper: InfrastructureMapper<
    NextClinicalDomain.NutritionalRiskFactor,
    NextClinicalInfraDtos.NutritionalRiskFactorPersistenceDto
  >;
  private readonly appetiteTestInfraMapper: InfrastructureMapper<
    AppetiteTestRef,
    AppetiteTestReferencePersistenceDto
  >;
  private readonly nextDiagnosticRuleInfraMapper: InfrastructureMapper<NextDiagnosticRule, NextDiagnosticRuleDtos.DiagnosticRulePersistenceDto>

  // Repo
  // private readonly patientDiagnosticDataRepo: PatientDiagnosticDataRepository
  // private readonly nutritionalAssessmentRepo: NutritionalAssessmentResultRepository
  private readonly anthroMeasureRepo: AnthropometricMeasureRepository;
  private readonly indicatorRepo: IndicatorRepository;
  private readonly growthRefTableRepo: GrowthReferenceTableRepository;
  private readonly growthRefChartRepo: GrowthReferenceChartRepository;
  private readonly biochemicalRefRepo: BiochemicalReferenceRepository;
  private readonly dataFieldRefRepo: DataFieldReferenceRepository;
  private readonly formulaFieldRefRepo: FormulaFieldRefrenceRepo;
  private readonly nextClinicalSignRefRepo: NextClinicalDomain.ClinicalSignReferenceRepository;
  private readonly nextNutritionalRiskFactorRepo: NextClinicalDomain.NutritionalRiskFactorRepository;
  private readonly appetiteTestRepo: AppetiteTestRefRepository;
  private readonly nextDiagnosticRuleRepo: NextDiagnosticRuleRepo;
  // Domain Services
  private readonly anthroVariableGenerator: IAnthropometricVariableGeneratorService;
  private readonly anthroValidationService: IAnthropometricValidationService;
  private readonly growthIndicatorService: IGrowthIndicatorService;
  private readonly growthRefSelectionService: IReferenceSelectionService;
  private readonly normalizeAnthropometricDataService: INormalizeAnthropometricDataService;
  private readonly biologicalInterpretationService: IBiologicalInterpretationService;
  private readonly biologicalValidationService: IBiologicalValidationService;
  private readonly biologicalVariableGeneratorService: IBiologicalVariableGeneratorService;
  private readonly dataFieldValidationService: DataFieldValidationService;
  private readonly nextNutritionalAssessmentService: INextNutritionalAssessmentService;
  private readonly normalizeDataFieldResponseService: INormalizeDataFieldResponseService;
  private readonly nextClinicalEvaluationService: NextClinicalDomain.IClinicalEvaluationService;
  private readonly nextClinicalVariableGenertorService: NextClinicalDomain.IClinicalVariableGeneratorService;
  private readonly nextClinicalInterpretationService: NextClinicalDomain.IClinicalInterpretationService;
  private readonly nextClinicalValidationService: NextClinicalDomain.IClinicalValidationService;
  private readonly appetiteTestService: IAppetiteTestService;
  private readonly diagnosticEvaluator: IDiagnosticEvaluator;

  // Domain Services Associates
  private readonly zScoreCalculationService: IZScoreCalculationService;
  private readonly zScoreInterpretationService: IZScoreInterpretationService;

  // Domain Factory
  private readonly nextNutritionalAssessmentFactory: Factory<
    CreateNextNutritionalAssessmentResultProps,
    NextNutritionalAssessmentResult
  >;

  // Application Mapper
  private readonly anthroMeasureAppMapper: ApplicationMapper<
    AnthropometricMeasure,
    AnthropometricMeasureDto
  >;
  private readonly indicatorAppMapper: ApplicationMapper<
    Indicator,
    IndicatorDto
  >;
  private readonly growthRefChartAppMapper: ApplicationMapper<
    GrowthReferenceChart,
    GrowthReferenceChartDto
  >;
  private readonly growthRefTableAppMapper: ApplicationMapper<
    GrowthReferenceTable,
    GrowthReferenceTableDto
  >;

  private readonly biochemicalRefAppMapper: ApplicationMapper<
    BiochemicalReference,
    BiochemicalReferenceDto
  >;
  private readonly dataFieldRefAppMapper: ApplicationMapper<
    DataFieldReference,
    DataFieldReferenceDto
  >;
  private readonly formulaFieldRefAppMapper: ApplicationMapper<
    FormulaFieldReference,
    FormulaFieldReferenceDto
  >;
  private readonly nextClinicalSignRefAppMapper: ApplicationMapper<
    NextClinicalDomain.ClinicalSignReference,
    NextClinicalDtos.ClinicalSignReferenceDto
  >;
  private readonly nextNutritionalRiskFactorAppMapper: ApplicationMapper<
    NextClinicalDomain.NutritionalRiskFactor,
    NextClinicalDtos.NutritionalRiskFactorDto
  >;
  private readonly appetiteTestAppMapper: ApplicationMapper<
    AppetiteTestRef,
    AppetiteTestRefDto
  >;
  private readonly nextDiagnosticRuleAppMapper: ApplicationMapper<NextDiagnosticRule, NextDiagnosticRuleDto>;


  // UseCases
  private readonly createMeasureUC: UseCase<
    CreateAnthropometricMeasureRequest,
    CreateAnthropometricMeasureResponse
  >;
  private readonly getMeasureUC: UseCase<
    GetAnthropometricMeasureRequest,
    GetAnthropometricMeasureResponse
  >;
  private readonly updateMeasureUC: UseCase<
    UpdateAnthropometricMeasureRequest,
    UpdateAnthropometricMeasureResponse
  >;
  private readonly deleteMeasureUC: UseCase<
    DeleteAnthropometricMeasureRequest,
    DeleteAnthropometricMeasureResponse
  >;
  private readonly createIndicatorUC: UseCase<
    CreateIndicatorRequest,
    CreateIndicatorResponse
  >;
  private readonly getIndicatorUC: UseCase<
    GetIndicatorRequest,
    GetIndicatorResponse
  >;
  private readonly updateIndicatorUC: UseCase<
    UpdateIndicatorRequest,
    UpdateIndicatorResponse
  >;
  private readonly deleteIndicatorUC: UseCase<
    DeleteIndicatorRequest,
    DeleteIndicatorResponse
  >;
  private readonly createGrowthRefChartUC: UseCase<
    CreateGrowthReferenceChartRequest,
    CreateGrowthReferenceChartResponse
  >;
  private readonly getGrowthRefChartUC: UseCase<
    GetGrowthReferenceChartRequest,
    GetGrowthReferenceChartResponse
  >;
  private readonly updateGrowthRefChartUC: UseCase<
    UpdateGrowthReferenceChartRequest,
    UpdateGrowthReferenceChartResponse
  >;
  private readonly deleteGrowthRefChartUC: UseCase<
    DeleteGrowthReferenceChartRequest,
    DeleteGrowthReferenceChartResponse
  >;
  private readonly createGrowthRefTableUC: UseCase<
    CreateGrowthReferenceTableRequest,
    CreateGrowthReferenceTableResponse
  >;
  private readonly getGrowthRefTableUC: UseCase<
    GetGrowthReferenceTableRequest,
    GetGrowthReferenceTableResponse
  >;
  private readonly updateGrowthRefTableUC: UseCase<
    UpdateGrowthReferenceTableRequest,
    UpdateGrowthReferenceTableResponse
  >;
  private readonly deleteGrowthRefTableUC: UseCase<
    DeleteGrowthReferenceTableRequest,
    DeleteGrowthReferenceTableResponse
  >;
  private readonly calculateGrowthIndicatorValueUC: UseCase<
    CalculateGrowthIndicatorValueRequest,
    CalculateGrowthIndicatorValueResponse
  >;
  private readonly calculateAllAvailableGrowthIndicatorValueUC: UseCase<
    CalculateAllAvailableGrowthIndicatorValueRequest,
    CalculateAllAvailableGrowthIndicatorValueResponse
  >;
  private readonly normalizeAnthropometricDataUC: UseCase<
    NormalizeAnthropometricDataRequest,
    NormalizeAnthropometricDataResponse
  >;
  private readonly normalizeAndFillDefaultDataFieldResponseUC: UseCase<
    NormalizeAndFillDefaultDataFieldResponseRequest,
    NormalizeAndFillDefaultDataFieldResponseResponse
  >;

  private readonly createBiochemicalRefUC: UseCase<
    CreateBiochemicalReferenceRequest,
    CreateBiochemicalReferenceResponse
  >;
  private readonly getBiochemicalRefUC: UseCase<
    GetBiochemicalReferenceRequest,
    GetBiochemicalReferenceResponse
  >;
  private readonly updateBiochemicalRefUC: UseCase<
    UpdateBiochemicalReferenceRequest,
    UpdateBiochemicalReferenceResponse
  >;
  private readonly deleteBiochemicalRefUC: UseCase<
    DeleteBiochemicalReferenceRequest,
    DeleteBiochemicalReferenceResponse
  >;
  private readonly makeBiologicalInterpretationUC: UseCase<
    MakeBiologicalInterpretationRequest,
    MakeBiologicalInterpretationResponse
  >;
  private readonly createDataFieldReferenceUC: UseCase<
    CreateDataFieldRefRequest,
    CreateDataFieldRefResponse
  >;
  private readonly createFormulaFieldReferenceUC: UseCase<
    CreateFormulaFieldReferenceRequest,
    CreateFormulaFieldReferenceResponse
  >;
  private readonly getDataFieldReferenceUC: UseCase<
    GetDataFieldRefRequest,
    GetDataFieldRefResponse
  >;
  private readonly getFormulaFieldReferenceUC: UseCase<
    GetFormulaFieldReferenceRequest,
    GetFormulaFieldReferenceResponse
  >;
  private readonly valideDataFieldResponseUC: UseCase<
    ValidateDataFieldResponseRequest,
    ValidateDataFieldResponseResponse
  >;
  private readonly nextCreateClinicalSignRefUC: UseCase<
    NextClinicalUseCase.CreateClinicalSignReferenceRequest,
    NextClinicalUseCase.CreateClinicalSignReferenceResponse
  >;
  private readonly nextGetClinicalSignRefUC: UseCase<
    NextClinicalUseCase.GetClinicalSignReferenceRequest,
    NextClinicalUseCase.GetClinicalSignReferenceResponse
  >;
  private readonly nextCreateNutritionalRiskFactorUC: UseCase<
    NextClinicalUseCase.CreateNutritionalRiskFactorRequest,
    NextClinicalUseCase.CreateNutritionalRiskFactorResponse
  >;
  private readonly nextGetNutritionalRiskFactorUC: UseCase<
    NextClinicalUseCase.GetNutritionalRiskFactorRequest,
    NextClinicalUseCase.GetNutritionalRiskFactorResponse
  >;
  private readonly nextMakeClinicalDataEvaluationUC: UseCase<
    NextClinicalUseCase.MakeClinicalEvaluationRequest,
    NextClinicalUseCase.MakeClinicalEvaluationResponse
  >;
  private readonly nextMakeClinicalDataInterpretationUC: UseCase<
    NextClinicalUseCase.MakeClinicalInterpretationRequest,
    NextClinicalUseCase.MakeClinicalInterpretationResponse
  >;
  private readonly createAppetiteTestRefUC: UseCase<
    CreateAppetiteTestRequest,
    CreateAppetiteTestResponse
  >;
  private readonly getAppetiteTestRefUC: UseCase<
    GetAppetiteTestRequest,
    GetAppetiteTestResponse
  >;
  private readonly evaluateAppetiteUC: UseCase<
    EvaluateAppetiteRequest,
    EvaluateAppetiteResponse
  >;

  // Core Diagnostic Use Cases

  private readonly makeNextIndependentDiagnosticUC: UseCase<
    MakeNextIndependentDiagnosticRequest,
    MakeNextIndependentDiagnosticResponse
  >;

  private readonly nextCreateDiagnosticRuleUC: UseCase<NextCreateDiagnosticRuleRequest, NextCreateDiagnosticRuleResponse>
  private readonly nextGetDiagnosticRuleUC: UseCase<NextGetDiagnosticRuleRequest, NextGetDiagnosticRuleResponse>

  // Application Services
  private readonly anthroMeasureAppService: IAnthropometricMeasureService;
  private readonly indicatorAppService: IIndicatorService;
  private readonly growthChartAppService: IGrowthReferenceChartService;
  private readonly growthTableAppService: IGrowthReferenceTableService;
  private readonly normalizeDataAppService: INormalizeDataAppService;
  private readonly biochemicalRefAppService: IBiochemicalReferenceService;
  private readonly biologicalAnalysisAppService: IBiologicalAnalysisAppService;
  private readonly nutritionalDiagnosticAppService: INutritionalDiagnosticService;
  private readonly growthIndicatorValueAppService: IGrowthIndicatorValueAppService;
  private readonly dataFieldReferenceAppService: IDataFieldReferenceService;
  private readonly formulaFieldReferenceAppService: IFormulaFieldReferenceService;
  private readonly nextClinicalSignRefAppService: NextClinicalAppServices.IClinicalSignRefService;
  private readonly nextClinicalAnalysisAppService: NextClinicalAppServices.IClinicalAnalysisService;
  private readonly nextNutritionalRiskFactorAppService: NextClinicalAppServices.INutritionalRiskFactorService;
  private readonly appetiteTestAppService: IAppetiteTestAppService;
  private readonly nextDiagnosticRuleAppService: INextDiagnosticRuleAppService;
  // ACL

  private readonly unitAcl: UnitAcl;

  private constructor(
    expo: SQLiteDatabase | null,
    eventBus: IEventBus
  ) {
    this.expo = expo;
    this.idGenerator = new GenerateUUID();
    this.eventBus = eventBus;

    this.unitAcl = new UnitACLImpl(
      UnitContext.init(expo, this.eventBus).getService()
    );


    this.anthroMeasureInfraMapper = new AnthropometricMeasureInfraMapper();
    this.indicatorInfraMapper = new IndicatorInfraMapper();
    this.growthRefTableInfraMapper = new GrowthReferenceTableInfraMapper();
    this.growthRefChartInfraMapper = new GrowthReferenceChartInfraMapper();
    this.biochemicalRefInfraMapper = new BiochemicalReferenceInfraMapper();
    this.dataFieldRefInfraMapper = new DataFieldReferenceInfraMapper();
    this.formulaFieldRefInfraMapper = new FormulaFieldReferenceInfraMapper();
    this.nextClinicalSignRefInfraMapper =
      new NextClinicalInfraMappers.ClinicalSignReferenceInfraMapper();
    this.nextNutritionalRiskFactorInfraMapper =
      new NextClinicalInfraMappers.NutritionalRiskFactorInfraMapper();
    this.appetiteTestInfraMapper = new AppetiteTestInfraMapper();
    this.nextDiagnosticRuleInfraMapper = new NextDiagnosticRuleInfraMappers.DiagnosticRuleInfraMapper()

    // Initialiser les repositories
    this.anthroMeasureRepo = new AnthropometricMeasureRepositoryExpoImpl(
      this.expo as SQLiteDatabase,
      this.anthroMeasureInfraMapper,
      anthropometric_measures,
      this.eventBus
    );
    this.indicatorRepo = new IndicatorRepositoryExpoImpl(
      this.expo as SQLiteDatabase,
      this.indicatorInfraMapper,
      indicators,
      this.eventBus
    );
    this.growthRefTableRepo = new GrowthReferenceTableRepositoryExpoImpl(
      this.expo as SQLiteDatabase,
      this.growthRefTableInfraMapper,
      growth_reference_tables,
      this.eventBus
    );
    this.growthRefChartRepo = new GrowthReferenceChartRepositoryExpoImpl(
      this.expo as SQLiteDatabase,
      this.growthRefChartInfraMapper,
      growth_reference_charts,
      this.eventBus
    );

    this.biochemicalRefRepo = new BiochemicalReferenceRepositoryExpoImpl(
      this.expo as SQLiteDatabase,
      this.biochemicalRefInfraMapper,
      biochemical_references,
      this.eventBus
    );
    this.dataFieldRefRepo = new DataFieldRepositoryExpoImpl(
      this.expo as SQLiteDatabase,
      this.dataFieldRefInfraMapper,
      data_field_references,
      this.eventBus
    );
    this.formulaFieldRefRepo = new FormulaFieldReferenceExpoRepo(
      this.expo as SQLiteDatabase,
      this.formulaFieldRefInfraMapper,
      formula_field_references
    )
    this.nextClinicalSignRefRepo = new NextClinicalInfraRepo.ClinicalSignReferenceRepositoryExpoImpl(
      this.expo as SQLiteDatabase,
      this.nextClinicalSignRefInfraMapper,
      next_clinical_sign_references,
      this.eventBus
    );
    this.nextNutritionalRiskFactorRepo = new NextClinicalInfraRepo.NutritionalRiskFactorRepositoryExpoImpl(
      this.expo as SQLiteDatabase,
      this.nextNutritionalRiskFactorInfraMapper,
      nutritional_risk_factors,
      this.eventBus
    );
    this.appetiteTestRepo = new AppetiteTestRefRepositoryExpoImpl(
      this.expo as SQLiteDatabase,
      this.appetiteTestInfraMapper,
      next_appetite_test_references
    );

    this.nextDiagnosticRuleRepo = new NextDiagnosticRuleInfraRepo.DiagnosticRuleRepositoryExpoImpl(this.expo as SQLiteDatabase, this.nextDiagnosticRuleInfraMapper, next_diagnostic_rule, this.eventBus)
    // Initialiser les services de domaine
    const anthroComputingHelper = new AnthroComputingHelper();
    const zScoreStrategies = [
      new AgeBasedStrategy(anthroComputingHelper),
      new LenheiBasedStrategy(anthroComputingHelper),
      new TableBasedStrategy(),
    ];
    this.zScoreCalculationService = new ZScoreCalculationService(
      zScoreStrategies
    );
    this.zScoreInterpretationService = new ZScoreInterpretationService();
    this.anthroVariableGenerator = new AnthropometricVariableGeneratorService(
      this.anthroMeasureRepo,
      this.unitAcl
    );
    this.anthroValidationService = new AnthropometricValidationService(
      this.anthroMeasureRepo,
      this.unitAcl
    );
    this.growthRefSelectionService = new GrowthReferenceSelectionService(
      this.growthRefChartRepo,
      this.growthRefTableRepo
    );
    this.growthIndicatorService = new GrowthIndicatorService(
      this.anthroMeasureRepo,
      this.indicatorRepo,
      this.growthRefSelectionService,
      this.zScoreCalculationService,
      this.zScoreInterpretationService
    );
    this.normalizeAnthropometricDataService =
      new NormalizeAnthropometricDataService(
        this.anthroMeasureRepo,
        this.unitAcl
      );
    this.biologicalInterpretationService = new BiologicalInterpretationService(
      this.biochemicalRefRepo,
      this.unitAcl
    );
    this.biologicalValidationService = new BiologicalValidationService(
      this.biochemicalRefRepo
    );
    this.biologicalVariableGeneratorService =
      new BiologicalVariableGeneratorService(this.biochemicalRefRepo);

    this.dataFieldValidationService = new DataFieldValidationService(
      this.dataFieldRefRepo
    );
    this.normalizeDataFieldResponseService =
      new NormalizeDataFieldResponseService(
        this.dataFieldRefRepo,
        this.unitAcl
      );
    this.nextClinicalEvaluationService =
      new NextClinicalDomain.ClinicalEvaluationService(
        this.nextClinicalSignRefRepo,
        this.normalizeDataFieldResponseService
      );
    this.nextClinicalInterpretationService =
      new NextClinicalDomain.ClinicalInterpretationService(
        this.nextNutritionalRiskFactorRepo
      );
    this.nextClinicalVariableGenertorService =
      new NextClinicalDomain.ClinicalVariableGeneratorService(
        this.nextClinicalSignRefRepo
      );
    this.nextClinicalValidationService =
      new NextClinicalDomain.ClinicalValidationService(
        this.dataFieldValidationService,
        this.nextClinicalSignRefRepo
      );
    this.appetiteTestService = new AppetiteTestService(this.appetiteTestRepo);
    this.diagnosticEvaluator = new DiagnosticEvaluator();
    // Factories Needs

    this.nextNutritionalAssessmentFactory =
      new NextNutritionalAssessmentResultFactory(this.idGenerator);
    // Services

    this.nextNutritionalAssessmentService =
      new NextNutritionalAssessmentService(
        this.anthroVariableGenerator,
        this.growthIndicatorService,
        this.nextClinicalEvaluationService,
        this.nextClinicalInterpretationService,
        this.nextClinicalVariableGenertorService,
        this.biologicalInterpretationService,
        this.biologicalVariableGeneratorService,
        this.nextDiagnosticRuleRepo,
        this.diagnosticEvaluator,
        this.nextNutritionalAssessmentFactory
      );


    // Initialiser les fabriques de domaine

    // Initialiser les mappers d'application
    this.anthroMeasureAppMapper = new AnthropometricMeasureMapper();
    this.indicatorAppMapper = new IndicatorMapper();
    this.growthRefChartAppMapper = new GrowthReferenceChartMapper();
    this.growthRefTableAppMapper = new GrowthReferenceTableMapper();
    this.biochemicalRefAppMapper = new BiochemicalReferenceMapper();
    this.dataFieldRefAppMapper = new DataFieldReferenceMapper();
    this.formulaFieldRefAppMapper = new FormulaFieldReferenceMapper();
    this.nextClinicalSignRefAppMapper =
      new NextMappers.ClinicalSignReferenceMapper();
    this.nextNutritionalRiskFactorAppMapper =
      new NextMappers.NutritionalRiskFactorMapper();
    this.appetiteTestAppMapper = new AppetiteTestReferenceMapper();
    this.nextDiagnosticRuleAppMapper = new NextDiagnosticRuleAppMapper();


    // Initialiser les cas d'utilisation
    this.createMeasureUC = new CreateAnthropometricMeasureUseCase(
      this.idGenerator,
      this.anthroMeasureRepo
    );
    this.getMeasureUC = new GetAnthropometricMeasureUseCase(
      this.anthroMeasureRepo,
      this.anthroMeasureAppMapper
    );
    this.updateMeasureUC = new UpdateAnthropometricMeasureUseCase(
      this.anthroMeasureRepo,
      this.anthroMeasureAppMapper
    );
    this.deleteMeasureUC = new DeleteAnthropometricMeasureUseCase(
      this.anthroMeasureRepo,
      this.anthroMeasureAppMapper
    );

    this.createIndicatorUC = new CreateIndicatorUseCase(
      this.idGenerator,
      this.indicatorRepo
    );
    this.getIndicatorUC = new GetIndicatorUseCase(
      this.indicatorRepo,
      this.indicatorAppMapper
    );
    this.updateIndicatorUC = new UpdateIndicatorUseCase(
      this.indicatorRepo,
      this.indicatorAppMapper
    );
    this.deleteIndicatorUC = new DeleteIndicatorUseCase(
      this.indicatorRepo,
      this.indicatorAppMapper
    );

    this.createGrowthRefChartUC = new CreateGrowthReferenceChartUseCase(
      this.idGenerator,
      this.growthRefChartRepo
    );
    this.getGrowthRefChartUC = new GetGrowthReferenceChartUseCase(
      this.growthRefChartRepo,
      this.growthRefChartAppMapper
    );
    this.updateGrowthRefChartUC = new UpdateGrowthReferenceChartUseCase(
      this.growthRefChartRepo,
      this.growthRefChartAppMapper
    );
    this.deleteGrowthRefChartUC = new DeleteGrowthReferenceChartUseCase(
      this.growthRefChartRepo,
      this.growthRefChartAppMapper
    );

    // Growth Reference Table Use Cases
    this.createGrowthRefTableUC = new CreateGrowthReferenceTableUseCase(
      this.idGenerator,
      this.growthRefTableRepo
    );
    this.getGrowthRefTableUC = new GetGrowthReferenceTableUseCase(
      this.growthRefTableRepo,
      this.growthRefTableAppMapper
    );
    this.updateGrowthRefTableUC = new UpdateGrowthReferenceTableUseCase(
      this.growthRefTableRepo,
      this.growthRefTableAppMapper
    );
    this.deleteGrowthRefTableUC = new DeleteGrowthReferenceTableUseCase(
      this.growthRefTableAppMapper,
      this.growthRefTableRepo
    );
    // Growth Indicator value Use Cases

    this.calculateGrowthIndicatorValueUC =
      new CalculateGrowthIndicatorValueUseCase(
        this.anthroValidationService,
        this.anthroVariableGenerator,
        this.growthIndicatorService
      );
    this.calculateAllAvailableGrowthIndicatorValueUC =
      new CalculateAllAvailableGrowthIndicatorValueUseCase(
        this.anthroValidationService,
        this.anthroVariableGenerator,
        this.growthIndicatorService
      );

    this.normalizeAnthropometricDataUC = new NormalizeAnthropometricDataUseCase(
      this.normalizeAnthropometricDataService
    );
    // Biochemical Reference Use Cases
    this.createBiochemicalRefUC = new CreateBiochemicalReferenceUseCase(
      this.idGenerator,
      this.biochemicalRefRepo
    );
    this.getBiochemicalRefUC = new GetBiochemicalReferenceUseCase(
      this.biochemicalRefRepo,
      this.biochemicalRefAppMapper
    );
    this.updateBiochemicalRefUC = new UpdateBiochemicalReferenceUseCase(
      this.biochemicalRefRepo,
      this.biochemicalRefAppMapper
    );
    this.deleteBiochemicalRefUC = new DeleteBiochemicalReferenceUseCase(
      this.biochemicalRefRepo,
      this.biochemicalRefAppMapper
    );
    this.makeBiologicalInterpretationUC =
      new MakeBiologicalInterpretationUseCase(
        this.biologicalValidationService,
        this.biologicalInterpretationService
      );

    // Nexted version useCases
    this.createDataFieldReferenceUC = new CreateDataFieldRefUseCase(
      this.idGenerator,
      this.dataFieldRefRepo
    );
    this.createFormulaFieldReferenceUC = new CreateFormulaFieldReferenceUseCase(
      this.idGenerator,
      this.formulaFieldRefRepo
    );
    this.getDataFieldReferenceUC = new GetDataFieldRefUseCase(
      this.dataFieldRefRepo,
      this.dataFieldRefAppMapper
    );
    this.getFormulaFieldReferenceUC = new GetFormulaFieldReferenceUseCase(
      this.formulaFieldRefRepo,
      this.formulaFieldRefAppMapper
    );
    this.valideDataFieldResponseUC = new ValidateDataFieldResponseUseCase(
      this.dataFieldValidationService
    );
    this.normalizeAndFillDefaultDataFieldResponseUC =
      new NormalizeAndFillDefaultDataFieldResponseUseCase(
        this.normalizeDataFieldResponseService
      );
    this.nextCreateClinicalSignRefUC =
      new NextClinicalUseCase.CreateClinicalSignReferenceUseCase(
        this.nextClinicalSignRefRepo,
        this.idGenerator
      );
    this.nextGetClinicalSignRefUC =
      new NextClinicalUseCase.GetClinicalSignReferenceUseCase(
        this.nextClinicalSignRefRepo,
        this.nextClinicalSignRefAppMapper
      );
    this.nextCreateNutritionalRiskFactorUC =
      new NextClinicalUseCase.CreateNutritionalRiskFactorUseCase(
        this.idGenerator,
        this.nextNutritionalRiskFactorRepo
      );
    this.nextGetNutritionalRiskFactorUC =
      new NextClinicalUseCase.GetNutritionalRiskFactorUseCase(
        this.nextNutritionalRiskFactorRepo,
        this.nextNutritionalRiskFactorAppMapper
      );
    this.nextMakeClinicalDataEvaluationUC =
      new NextClinicalUseCase.MakeClinicalEvaluationUseCase(
        this.dataFieldValidationService,
        this.nextClinicalSignRefRepo,
        this.nextClinicalEvaluationService
      );
    this.nextMakeClinicalDataInterpretationUC =
      new NextClinicalUseCase.MakeClinicalInterpretationUseCase(
        this.nextClinicalInterpretationService
      );

    this.createAppetiteTestRefUC = new CreateAppetiteTestUseCase(
      this.idGenerator,
      this.appetiteTestRepo
    );
    this.getAppetiteTestRefUC = new GetAppetiteTestUseCase(
      this.appetiteTestRepo,
      this.appetiteTestAppMapper
    );
    this.evaluateAppetiteUC = new EvaluateAppetiteUseCase(
      this.appetiteTestService
    );
    // Core Diagnostic Use Cases
    // Core Diagnostic Rules
    this.nextCreateDiagnosticRuleUC = new NextCreateDiagnosticRuleUseCase(
      this.idGenerator, this.nextDiagnosticRuleRepo)
    this.nextGetDiagnosticRuleUC = new NextGetDiagnosticRuleUseCase(
      this.nextDiagnosticRuleRepo,
      this.nextDiagnosticRuleAppMapper
    );

    // Core Nutritional Diagnostic
    this.makeNextIndependentDiagnosticUC =
      new MakeNextIndependentDiagnosticUseCase(
        this.nextNutritionalAssessmentService,
        this.dataFieldValidationService,
        this.nextClinicalSignRefRepo,
        new NextNutritionalAssessmentResultMapper()
      );
    // Application Services
    this.anthroMeasureAppService = new AnthropometricMeasureService({
      createUC: this.createMeasureUC,
      getUC: this.getMeasureUC,
      updateUC: this.updateMeasureUC,
      deleteUC: this.deleteMeasureUC,
    });

    this.indicatorAppService = new IndicatorService({
      createUC: this.createIndicatorUC,
      getUC: this.getIndicatorUC,
      updateUC: this.updateIndicatorUC,
      deleteUC: this.deleteIndicatorUC,
    });

    this.growthChartAppService = new GrowthReferenceChartService({
      createUC: this.createGrowthRefChartUC,
      getUC: this.getGrowthRefChartUC,
      updateUC: this.updateGrowthRefChartUC,
      deleteUC: this.deleteGrowthRefChartUC,
    });

    this.growthTableAppService = new GrowthReferenceTableService({
      createUC: this.createGrowthRefTableUC,
      getUC: this.getGrowthRefTableUC,
      updateUC: this.updateGrowthRefTableUC,
      deleteUC: this.deleteGrowthRefTableUC,
    });
    this.growthIndicatorValueAppService = new GrowthIndicatorValueAppService({
      calculateIndicator: this.calculateGrowthIndicatorValueUC,
      calculateAllAvailableIndicator:
        this.calculateAllAvailableGrowthIndicatorValueUC,
    });
    this.normalizeDataAppService = new NormalizeDataAppService({
      normalizeAnthropometricDataUC: this.normalizeAnthropometricDataUC,
      normalizeAndFillDefaultUC:
        this.normalizeAndFillDefaultDataFieldResponseUC,
    });

    this.biochemicalRefAppService = new BiochemicalReferenceService({
      createUC: this.createBiochemicalRefUC,
      getUC: this.getBiochemicalRefUC,
      updateUC: this.updateBiochemicalRefUC,
      deleteUC: this.deleteBiochemicalRefUC,
    });
    this.biologicalAnalysisAppService = new BiologicalAnalysisAppService({
      makeInterpretation: this.makeBiologicalInterpretationUC,
    });
    this.dataFieldReferenceAppService = new DataFieldReferenceService({
      createUC: this.createDataFieldReferenceUC,
      getUC: this.getDataFieldReferenceUC,
      validationUC: this.valideDataFieldResponseUC,
    });
    this.formulaFieldReferenceAppService = new FormulaFieldReferenceService({
      createUC: this.createFormulaFieldReferenceUC,
      getUC: this.getFormulaFieldReferenceUC,
    });
    this.nextClinicalSignRefAppService =
      new NextClinicalAppServices.ClinicalSignRefService({
        createUC: this.nextCreateClinicalSignRefUC,
        getUC: this.nextGetClinicalSignRefUC,
      });
    this.nextNutritionalRiskFactorAppService =
      new NextClinicalAppServices.NutritionalRiskFactorService({
        createUC: this.nextCreateNutritionalRiskFactorUC,
        getUC: this.nextGetNutritionalRiskFactorUC,
      });
    this.nextClinicalAnalysisAppService =
      new NextClinicalAppServices.ClinicalDataAnalysisService({
        evaluateUC: this.nextMakeClinicalDataEvaluationUC,
        interpretUC: this.nextMakeClinicalDataInterpretationUC,
      });

    this.appetiteTestAppService = new AppetiteTestAppService({
      createUC: this.createAppetiteTestRefUC,
      evaluateAppetiteUC: this.evaluateAppetiteUC,
      getUC: this.getAppetiteTestRefUC,
    });

    this.nextDiagnosticRuleAppService = new NextDiagnosticRuleAppService({
      createUC: this.nextCreateDiagnosticRuleUC,
      getUC: this.nextGetDiagnosticRuleUC,
    })

    this.nutritionalDiagnosticAppService = new NutritionalDiagnosticService({
      makeNextIndependentDiagnosticUC: this.makeNextIndependentDiagnosticUC,
    });
  }

  static init(
    expo: SQLiteDatabase | null,
    eventBus: IEventBus
  ) {
    if (!this.instance) {
      this.instance = new EvaluationContext(expo, eventBus);
    }
    return this.instance as EvaluationContext;
  }
  // Méthodes d'accès aux services d'application
  getAnthropometricMeasureService(): IAnthropometricMeasureService {
    return this.anthroMeasureAppService;
  }

  getIndicatorService(): IIndicatorService {
    return this.indicatorAppService;
  }

  getGrowthReferenceChartService(): IGrowthReferenceChartService {
    return this.growthChartAppService;
  }

  getGrowthReferenceTableService(): IGrowthReferenceTableService {
    return this.growthTableAppService;
  }
  getGrowthIndicatorValueService(): IGrowthIndicatorValueAppService {
    return this.growthIndicatorValueAppService;
  }


  getBiochemicalReferenceService(): IBiochemicalReferenceService {
    return this.biochemicalRefAppService;
  }
  getBiologicalAnalysisService(): IBiologicalAnalysisAppService {
    return this.biologicalAnalysisAppService;
  }
  getNutritionalDiagnosticService(): INutritionalDiagnosticService {
    return this.nutritionalDiagnosticAppService;
  }


  getNormalizeDataService(): INormalizeDataAppService {
    return this.normalizeDataAppService;
  }
  getDataFieldService(): IDataFieldReferenceService {
    return this.dataFieldReferenceAppService;
  }
  getFormulaFieldService(): IFormulaFieldReferenceService {
    return this.formulaFieldReferenceAppService;
  }
  getNextClinicalRefService(): NextClinicalAppServices.IClinicalSignRefService {
    return this.nextClinicalSignRefAppService;
  }
  getNextNutritionalRiskFactorService(): NextClinicalAppServices.INutritionalRiskFactorService {
    return this.nextNutritionalRiskFactorAppService;
  }
  getNextClinicalAnalysis(): NextClinicalAppServices.IClinicalAnalysisService {
    return this.nextClinicalAnalysisAppService;
  }
  getNextDiagnosticRule(): INextDiagnosticRuleAppService {
    return this.nextDiagnosticRuleAppService
  }
  getAppetiteTest(): IAppetiteTestAppService {
    return this.appetiteTestAppService;
  }

  // Méthode de nettoyage des ressources si nécessaire
  dispose(): void {
    EvaluationContext.instance = null;
  }
  async reset() {
    const db = drizzle(this.expo as SQLiteDatabase)
    db.transaction(async (tx) => {
      await this.indicatorRepo.reset(tx);
      await this.appetiteTestRepo.reset(tx);
      await this.dataFieldRefRepo.reset(tx);
      await this.anthroMeasureRepo.reset(tx);
      await this.growthRefChartRepo.reset(tx);
      await this.growthRefTableRepo.reset(tx);
      await this.biochemicalRefRepo.reset(tx);
      await this.nextClinicalSignRefRepo.reset(tx);
      await this.nextDiagnosticRuleRepo.reset(tx);
    })
  }
}
