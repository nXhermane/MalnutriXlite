import {
  AggregateID,
  DomainDateTime,
  Gender,
  handleError,
  Result,
  Sex,
  SystemCode,
  Birthday,
  ConditionResult,
  formatError,
} from '@/core/shared';
import { NextCore } from '../../domain';
import { IPatientService } from '@/core/patient';
import {
  GetLatestValuesUntilDateDto,
  IMedicalRecordService,
  MedicalRecordDto,
} from '@/core/medical_record/application/next';
import { DataFieldContext } from '@/core/medical_record/domain/next/models/types';
import {
  AnthroSystemCodes,
  DAY_IN_MONTHS,
  GrowthIndicatorValueDto,
  IGrowthIndicatorValueAppService,
  INormalizeDataAppService,
  EvaluationContext,
  NextClinicalAppServices,
} from '@/core/evaluation';
import {
  COMPLICATION_CODES,
  ConsecutiveVariable,
  consecutiveVariable,
} from '@/core/constants';
import { ClinicalEvaluationResultDto } from '@/core/evaluation/application/dtos/next/clinical';

type PatientInfo = {
  [AnthroSystemCodes.SEX]: Sex;
  [AnthroSystemCodes.AGE_IN_DAY]: number;
  [AnthroSystemCodes.AGE_IN_MONTH]: number;
};

export interface NextMedicalRecordVariableTransformerACLServices {
  patientService: IPatientService;
  medicalRecordService: IMedicalRecordService;
  growthIndicatorValuesService: IGrowthIndicatorValueAppService;
  normalizeData: INormalizeDataAppService;
  clinicalAnalyseService: NextClinicalAppServices.IClinicalAnalysisService;
}

export class NextMedicalRecordVariableTransformerAclImpl
  implements NextCore.MedicalRecordVariableTransformerAcl
{
  constructor(
    private readonly services: NextMedicalRecordVariableTransformerACLServices
  ) {}

  async getVariableByDate(
    patientId: AggregateID,
    date: DomainDateTime
  ): Promise<Result<NextCore.MedicalRecordVariables>> {
    try {
      const patientInfoRes = await this.getPatientInfo(patientId);
      const latestMeasurementRes = await this.getLatestMeasurmentUntilDate(
        patientId,
        date
      );
      const combinedRes = Result.combine([
        patientInfoRes,
        latestMeasurementRes,
      ]);
      if (combinedRes.isFailure) {
        return Result.fail(
          formatError(
            combinedRes,
            NextMedicalRecordVariableTransformerAclImpl.name
          )
        );
      }
      const growthIndicatorRes = await this.computeGrowthIndicatorValues(
        patientInfoRes.val,
        latestMeasurementRes.val.anthropometric
      );
      if (growthIndicatorRes.isFailure) {
        return Result.fail(
          formatError(
            growthIndicatorRes,
            NextMedicalRecordVariableTransformerAclImpl.name
          )
        );
      }
      const clinicalEvaluationRes =
        await this.evaluateClinicalSignsFromDataFields(
          latestMeasurementRes.val.dataFields,
          {
            age_in_month: patientInfoRes.val[AnthroSystemCodes.AGE_IN_MONTH],
            age_in_day: patientInfoRes.val[AnthroSystemCodes.AGE_IN_DAY],
            sex: patientInfoRes.val[AnthroSystemCodes.SEX],
          }
        );
      if (clinicalEvaluationRes.isFailure) {
        return Result.fail(
          formatError(
            clinicalEvaluationRes,
            NextMedicalRecordVariableTransformerAclImpl.name
          )
        );
      }

      return this.computeAllAsVariables(
        latestMeasurementRes.val,
        growthIndicatorRes.val,
        clinicalEvaluationRes.val
      );
    } catch (e) {
      return handleError(e);
    }
  }

  async getConsecutiveVariable<T extends string>(
    patientId: AggregateID,
    code: SystemCode<T>,
    type: NextCore.ConsecutiveVariableType,
    counter: number
  ): Promise<Result<Record<ConsecutiveVariable<T>, number>>> {
    try {
      const medicalRecordDtoRes = await this.getMedicalRecordData(patientId);
      if (medicalRecordDtoRes.isFailure) {
        return Result.fail(
          formatError(
            medicalRecordDtoRes,
            NextMedicalRecordVariableTransformerAclImpl.name
          )
        );
      }

      return this.getConsecutiveDataArrayByType(
        medicalRecordDtoRes.val,
        code.unpack(),
        type,
        counter,
        patientId
      );
    } catch (e) {
      return handleError(e);
    }
  }

  async getLatestDataFieldsUntilDate(
    patientId: AggregateID,
    date: DomainDateTime
  ): Promise<
    Result<Omit<GetLatestValuesUntilDateDto['dataFields'][0], 'recordAt'>[]>
  > {
    try {
      const latestValuesResponse =
        await this.services.medicalRecordService.getLatestValuesUntilDate({
          medicalRecordId: patientId,
          date: date,
        });

      if ('content' in latestValuesResponse) {
        const errorContent = JSON.parse(latestValuesResponse.content);
        return Result.fail(errorContent);
      }

      return Result.ok(latestValuesResponse.data.dataFields);
    } catch (e) {
      return handleError(e);
    }
  }

  private async getConsecutiveDataArrayByType<T extends string>(
    medicalRecord: MedicalRecordDto,
    code: T,
    type: NextCore.ConsecutiveVariableType,
    counter: number,
    patientId?: AggregateID
  ): Promise<Result<Record<ConsecutiveVariable<T>, number>>> {
    try {
      switch (type) {
        case NextCore.ConsecutiveVariableType.ANTHROP: {
          const filteredArray = medicalRecord.anthropometricData.filter(
            item => item.code === code
          );
          if (filteredArray.length === 0) {
            return Result.fail(`The consecutive value of ${code} not found.`);
          }
          const sortedArray = this.sortValues(filteredArray);
          const normalizedArrayRes =
            await this.normalizeAnthropometricDataSequential(sortedArray);
          if (normalizedArrayRes.isFailure) {
            return Result.fail(formatError(normalizedArrayRes));
          }
          const normalizedArray = normalizedArrayRes.val;

          const consecutiveVariables: Record<
            ConsecutiveVariable<T>,
            number
          > = {} as Record<ConsecutiveVariable<T>, number>;
          for (let i = 0; i < counter && i < normalizedArray.length; i++) {
            const currentValue = normalizedArray[i];
            consecutiveVariables[consecutiveVariable(code, i)] =
              currentValue.value;
          }
          return Result.ok(consecutiveVariables);
        }
        case NextCore.ConsecutiveVariableType.DATA_FIELD: {
          const filteredArray = medicalRecord.dataFieldsResponse.filter(
            item => item.code === code
          );
          if (filteredArray.length === 0) {
            return Result.fail(`The consecutive value of ${code} not found.`);
          }
          const sortedArray = this.sortValues(filteredArray);
          const consecutiveVariables: Record<
            ConsecutiveVariable<T>,
            number
          > = {} as Record<ConsecutiveVariable<T>, number>;
          for (let i = 0; i < counter && i < sortedArray.length; i++) {
            const currentValue = sortedArray[i];
            consecutiveVariables[consecutiveVariable(code, i)] =
              currentValue.data as number;
          }
          return Result.ok(consecutiveVariables);
        }
        case NextCore.ConsecutiveVariableType.CLINICAL: {
          // TODO:
          // BUG: ici on peux trouver de conséquitive variable normalement donc sa va surment genere d'erreur
          // Générer les variables consécutives d'évaluation clinique
          if (!patientId) {
            return Result.fail(
              'Patient ID is required for clinical evaluation'
            );
          }
          const patientInfoRes = await this.getPatientInfo(patientId);
          if (patientInfoRes.isFailure) {
            return Result.fail(formatError(patientInfoRes));
          }
          const clinicalEvaluationRes =
            await this.evaluateClinicalSignsFromDataFields(
              medicalRecord.dataFieldsResponse,
              {
                age_in_month:
                  patientInfoRes.val[AnthroSystemCodes.AGE_IN_MONTH],
                age_in_day: patientInfoRes.val[AnthroSystemCodes.AGE_IN_DAY],
                sex: patientInfoRes.val[AnthroSystemCodes.SEX],
              }
            );
          if (clinicalEvaluationRes.isFailure) {
            return Result.fail(formatError(clinicalEvaluationRes));
          }
          const filteredArray = clinicalEvaluationRes.val.filter(
            item => item.code === code
          );
          if (filteredArray.length === 0) {
            return Result.fail(
              `The consecutive clinical evaluation value of ${code} not found.`
            );
          }
          const sortedArray = this.sortClinicalEvaluationValues(filteredArray);
          const consecutiveVariables: Record<
            ConsecutiveVariable<T>,
            number
          > = {} as Record<ConsecutiveVariable<T>, number>;
          for (let i = 0; i < counter && i < sortedArray.length; i++) {
            const currentValue = sortedArray[i];
            consecutiveVariables[consecutiveVariable(code, i)] =
              currentValue.isPresent
                ? ConditionResult.True
                : ConditionResult.False;
          }
          return Result.ok(consecutiveVariables);
        }
        case NextCore.ConsecutiveVariableType.BIOLOGICAL: {
          const filteredArray = medicalRecord.biologicalData.filter(
            item => item.code === code
          );
          if (filteredArray.length === 0) {
            return Result.fail(`The consecutive value of ${code} not found.`);
          }
          const sortedArray = this.sortValues(filteredArray);
          const consecutiveVariables: Record<
            ConsecutiveVariable<T>,
            number
          > = {} as Record<ConsecutiveVariable<T>, number>;
          for (let i = 0; i < counter && i < sortedArray.length; i++) {
            const currentValue = sortedArray[i];
            consecutiveVariables[consecutiveVariable(code, i)] =
              currentValue.value;
          }
          return Result.ok(consecutiveVariables);
        }
        default: {
          return Result.fail(`The consecutive value type not supported`);
        }
      }
    } catch (e) {
      return handleError(e);
    }
  }

  private sortValues<
    T extends { code: string; recordedAt?: string; recordAt?: string },
  >(array: T[]): T[] {
    return array.sort((a, b) => {
      const aDateStr = a.recordedAt || a.recordAt;
      const bDateStr = b.recordedAt || b.recordAt;
      if (!aDateStr || !bDateStr) return 0;
      const aDate = new DomainDateTime(aDateStr);
      const bDate = new DomainDateTime(bDateStr);
      return bDate.getTimestamp() - aDate.getTimestamp();
    });
  }

  private async getMedicalRecordData(
    patientId: AggregateID
  ): Promise<Result<MedicalRecordDto>> {
    try {
      const medicalRecordDataResponse =
        await this.services.medicalRecordService.get({
          patientIdOrMedicalRecordId: patientId,
        });
      if ('content' in medicalRecordDataResponse) {
        return Result.fail(JSON.parse(medicalRecordDataResponse.content));
      }
      return Result.ok(medicalRecordDataResponse.data);
    } catch (e) {
      return handleError(e);
    }
  }

  private computeAllAsVariables(
    latestMeasurement: GetLatestValuesUntilDateDto,
    growthIndicators: GrowthIndicatorValueDto[],
    clinicalEvaluations?: ClinicalEvaluationResultDto[]
  ): Result<Record<string, number | string>> {
    try {
      const anthroVariablesRes = this.computeAnthropometricVariables(
        latestMeasurement.anthropometric
      );
      const growthIndicatorVariablesRes =
        this.computeGrowthIndicatorVariables(growthIndicators);
      // const clinicalVariablesRes = this.computeClinicalVariables(
      //   latestMeasurement.complications
      // );
      const complicationVariablesRes = this.computeComplicationVariables(
        latestMeasurement.complications
      );
      const appetiteTestVariablesRes = this.computeAppetiteTestVariables(
        latestMeasurement.appetiteTest
      );
      const clinicalEvaluationVariablesRes = clinicalEvaluations
        ? this.computeClinicalEvaluationVariables(clinicalEvaluations)
        : Result.ok({});

      const combinedRes = Result.combine([
        anthroVariablesRes,
        growthIndicatorVariablesRes,
        // clinicalVariablesRes,
        complicationVariablesRes,
        appetiteTestVariablesRes,
        clinicalEvaluationVariablesRes,
      ]);
      if (combinedRes.isFailure) {
        return Result.fail(
          formatError(
            combinedRes,
            NextMedicalRecordVariableTransformerAclImpl.name
          )
        );
      }
      return Result.ok({
        ...anthroVariablesRes.val,
        ...growthIndicatorVariablesRes.val,
        // ...clinicalVariablesRes.val,
        ...complicationVariablesRes.val,
        ...appetiteTestVariablesRes.val,
        ...clinicalEvaluationVariablesRes.val,
      });
    } catch (e) {
      return handleError(e);
    }
  }

  private computeAnthropometricVariables(
    anthropometic: GetLatestValuesUntilDateDto['anthropometric']
  ): Result<Record<string, number>> {
    try {
      return Result.ok(
        anthropometic.reduce<Record<string, number>>((acc, curr) => {
          acc[curr.code] = curr.value;
          return acc;
        }, {})
      );
    } catch (e) {
      return handleError(e);
    }
  }

  private computeGrowthIndicatorVariables(
    growthIndicators: GrowthIndicatorValueDto[]
  ): Result<Record<string, number>> {
    try {
      return Result.ok(
        growthIndicators.reduce<Record<string, number>>((acc, curr) => {
          acc[curr.code] = curr.value;
          return acc;
        }, {})
      );
    } catch (e) {
      return handleError(e);
    }
  }

  private computeClinicalVariables(
    complications: GetLatestValuesUntilDateDto['complications']
  ): Result<Record<string, number>> {
    try {
      return Result.ok(
        complications.reduce<Record<string, number>>((acc, curr) => {
          acc[curr.code] = curr.isPresent
            ? ConditionResult.True
            : ConditionResult.False;
          return acc;
        }, {})
      );
    } catch (e) {
      return handleError(e);
    }
  }

  private computeAppetiteTestVariables(
    appetiteTest: GetLatestValuesUntilDateDto['appetiteTest']
  ): Result<Record<string, string>> {
    try {
      if (!appetiteTest) {
        return Result.ok({});
      }
      return Result.ok({
        [appetiteTest.code]: appetiteTest.result,
      });
    } catch (e) {
      return handleError(e);
    }
  }

  private computeComplicationVariables(
    complication: GetLatestValuesUntilDateDto['complications']
  ): Result<Record<string, number>> {
    try {
      const filtered = complication.filter(item => item.isPresent);
      return Result.ok({
        [COMPLICATION_CODES.COMPLICATIONS_NUMBER]: filtered.length,
        ...filtered.reduce<Record<string, number>>((acc, item) => {
          acc[item.code] = item.isPresent
            ? ConditionResult.True
            : ConditionResult.False;
          return acc;
        }, {}),
      });
    } catch (e) {
      return handleError(e);
    }
  }

  private async computeGrowthIndicatorValues(
    patientInfo: PatientInfo,
    anthropometricData: GetLatestValuesUntilDateDto['anthropometric']
  ): Promise<Result<GrowthIndicatorValueDto[]>> {
    try {
      const growthIndicatorResponse =
        await this.services.growthIndicatorValuesService.calculateAllAvailableIndicator(
          {
            ...patientInfo,
            anthropometricData: {
              anthropometricMeasures: anthropometricData,
            },
          }
        );
      if ('content' in growthIndicatorResponse) {
        return Result.fail(JSON.parse(growthIndicatorResponse.content));
      }
      return Result.ok(growthIndicatorResponse.data);
    } catch (e) {
      return handleError(e);
    }
  }

  private async getLatestMeasurmentUntilDate(
    patientId: AggregateID,
    date: DomainDateTime
  ): Promise<Result<GetLatestValuesUntilDateDto>> {
    try {
      const latestValuesResponse =
        await this.services.medicalRecordService.getLatestValuesUntilDate({
          medicalRecordId: patientId,
          date: date,
        });
      if ('content' in latestValuesResponse) {
        const _errorContent = JSON.parse(latestValuesResponse.content);
        return Result.fail(_errorContent);
      }
      return Result.ok(latestValuesResponse.data);
    } catch (e) {
      return handleError(e);
    }
  }

  private async getPatientInfo(
    patientId: AggregateID
  ): Promise<Result<PatientInfo>> {
    try {
      const patientResponse = await this.services.patientService.get({
        id: patientId,
      });
      if ('data' in patientResponse) {
        const patient = patientResponse.data[0];
        if (patient === undefined) {
          return Result.fail('Patient not found');
        }
        const gender = new Gender(patient.gender as Sex);
        const birthDate = new Birthday(patient.birthday);
        return Result.ok({
          [AnthroSystemCodes.SEX]: gender.sex as Sex,
          [AnthroSystemCodes.AGE_IN_DAY]: birthDate.getAgeInDays(),
          [AnthroSystemCodes.AGE_IN_MONTH]:
            birthDate.getAgeInDays() / DAY_IN_MONTHS,
        });
      }
      const _error = JSON.parse(patientResponse.content);
      return Result.fail(_error);
    } catch (e) {
      return handleError(e);
    }
  }

  private async normalizeAnthropometricDataSequential(
    sortedData: MedicalRecordDto['anthropometricData']
  ): Promise<Result<{ code: string; value: number; unit: string }[]>> {
    try {
      const normalizedResults = [];

      for (let i = 0; i < sortedData.length; i++) {
        const item = sortedData[i];

        try {
          const normalizeResult =
            await this.services.normalizeData.normalizeAnthropometricData({
              anthropometricMeasures: [item],
            });

          if ('content' in normalizeResult) {
            console.warn(
              `Failed to normalize item at index ${i}:`,
              normalizeResult.content
            );
            normalizedResults.push(item); // Garder l'original
          } else {
            const normalizedItem = normalizeResult.data[0];
            normalizedResults.push(normalizedItem || item);
          }
        } catch (itemError) {
          console.warn(`Error normalizing item at index ${i}:`, itemError);
          normalizedResults.push(item);
        }
      }
      return Result.ok(normalizedResults);
    } catch (error) {
      return handleError(error);
    }
  }

  private sortClinicalEvaluationValues(
    array: ClinicalEvaluationResultDto[]
  ): ClinicalEvaluationResultDto[] {
    // Pour les évaluations cliniques, nous n'avons pas de date d'enregistrement
    // Nous retournons simplement le tableau tel quel
    return array;
  }

  async evaluateClinicalSignsFromDataFields(
    dataFields: Omit<
      GetLatestValuesUntilDateDto['dataFields'][0],
      'recordAt'
    >[],
    context: EvaluationContext
  ): Promise<Result<ClinicalEvaluationResultDto[]>> {
    try {
      // Filtrer les data fields avec le contexte 'clinical evaluation'
      const filteredDataFields = dataFields
        .filter(df => df.context === DataFieldContext.CLINICAL_EVALUATION)
        .map(({ code, data }) => ({
          code,
          value: data,
        }));

      // Appeler le service d'évaluation clinique avec les data fields filtrés
      const evaluationResult =
        await this.services.clinicalAnalyseService.evaluate({
          context,
          data: filteredDataFields,
        });

      if ('content' in evaluationResult) {
        return Result.fail(JSON.parse(evaluationResult.content));
      }

      return Result.ok(evaluationResult.data);
    } catch (e) {
      return handleError(e);
    }
  }
  private computeClinicalEvaluationVariables(
    clinicalEvaluations: ClinicalEvaluationResultDto[]
  ): Result<Record<string, number>> {
    try {
      return Result.ok(
        clinicalEvaluations.reduce<Record<string, number>>((acc, curr) => {
          acc[curr.code] = curr.isPresent
            ? ConditionResult.True
            : ConditionResult.False;
          return acc;
        }, {})
      );
    } catch (e) {
      return handleError(e);
    }
  }
}
