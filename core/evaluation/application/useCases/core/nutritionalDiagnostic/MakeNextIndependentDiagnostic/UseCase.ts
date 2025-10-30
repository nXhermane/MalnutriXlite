import {
  ApplicationMapper,
  handleError,
  left,
  Result,
  right,
  UseCase,
  Sex,
  formatError,
} from '@/core/shared';
import { MakeNextIndependentDiagnosticResponse } from './Response';
import { NextNutritionalAssessmentResultDto, NutritionalAssessmentResultDto } from '../../../../dtos';
import {
  AnthropometricData,
  BiologicalTestResult,
  DAY_IN_YEARS,
  EvaluationContext,
  INextNutritionalAssessmentService,
  NextNutritionalAssessmentResult,
} from '../../../../../domain';
import { MakeNextIndependentDiagnosticRequest } from './Request';
import {
  DataFieldResponse,
  DataFieldResponseValue,
  IDataFieldValidatationService,
  NextClinicalDomain,
} from '../../../../../domain';
import { DataFieldResponseDto } from '../../../../dtos';
import { DATA_FIELD_CODE_TYPE, AnthroSystemCodes } from '@/core/constants';

export class MakeNextIndependentDiagnosticUseCase
  implements
    UseCase<
      MakeNextIndependentDiagnosticRequest,
      MakeNextIndependentDiagnosticResponse
    >
{
  constructor(
    private readonly nextNutritionalAssessmentService: INextNutritionalAssessmentService,
    private readonly dataFieldValidationService: IDataFieldValidatationService,
    private readonly clinicalRefRepo: NextClinicalDomain.ClinicalSignReferenceRepository,
    private mapper: ApplicationMapper<
      NextNutritionalAssessmentResult,
      NextNutritionalAssessmentResultDto
    >
  ) {}

  async execute(
    request: MakeNextIndependentDiagnosticRequest
  ): Promise<MakeNextIndependentDiagnosticResponse> {
    try {
      const context = this.getEvaluationContext(request);
      const anthropometricRes = this.createAnthropometricData(request);
      const clinicalDataRes = await this.createClinicalData(request);
      const biologicalRes = this.createBiologicalResults(request);
      const combinedRes = Result.combine([
        anthropometricRes,
        clinicalDataRes,
        biologicalRes,
      ]);
      if (combinedRes.isFailure) return left(combinedRes);
      const nextNutritionalAssessmentResult =
        await this.nextNutritionalAssessmentService.evaluateNutritionalStatus(
          context,
          anthropometricRes.val,
          clinicalDataRes.val,
          biologicalRes.val
        );
      if (nextNutritionalAssessmentResult.isFailure)
        return left(nextNutritionalAssessmentResult);
      return right(
        Result.ok(this.mapper.toResponse(nextNutritionalAssessmentResult.val))
      );
    } catch (e) {
      return left(handleError(e));
    }
  }

  private createBiologicalResults(
    request: MakeNextIndependentDiagnosticRequest
  ): Result<BiologicalTestResult[]> {
    const biologicaitTestResultRes = request.biological.map(testResult =>
      BiologicalTestResult.create(testResult)
    );
    const combinedResut = Result.combine(biologicaitTestResultRes);
    if (combinedResut.isFailure)
      return Result.fail(combinedResut.err as string);
    return Result.ok(biologicaitTestResultRes.map(res => res.val));
  }

  private async createClinicalData(
    request: MakeNextIndependentDiagnosticRequest
  ): Promise<Result<NextClinicalDomain.ClinicalData[]>> {
    const dataFieldResponseRes = this.createDataFieldResponses(
      request.clinical
    );
    if (dataFieldResponseRes.isFailure) {
      return Result.fail(
        formatError(
          dataFieldResponseRes,
          MakeNextIndependentDiagnosticUseCase.name
        )
      );
    }
    const dataFieldValidationResult = await this.validateDataFieldResponses(
      dataFieldResponseRes.val
    );
    if (dataFieldValidationResult.isFailure) {
      return Result.fail(
        formatError(
          dataFieldValidationResult,
          MakeNextIndependentDiagnosticUseCase.name
        )
      );
    }
    const fieldObj = dataFieldResponseRes.val.reduce((acc: any, current) => {
      acc[current.getCode()] = current.getValue();
      return acc;
    }, {});
    const clinicalRefs = await this.clinicalRefRepo.getAll();
    const clinicalDataRes = [];
    for (const ref of clinicalRefs) {
      const neededDataFields = ref.getNeededDataFields();
      if (
        neededDataFields.every(
          field =>
            fieldObj[field.code] != undefined ||
            (fieldObj[field.code] === undefined && !field.required)
        )
      ) {
        clinicalDataRes.push(
          NextClinicalDomain.ClinicalData.create({
            code: ref.getCode(),
            data: neededDataFields.reduce<
              Record<DATA_FIELD_CODE_TYPE, DataFieldResponseValue>
            >((acc, current) => {
              if (fieldObj[current.code] === undefined) return acc;
              acc[current.code] = fieldObj[current.code];
              return acc;
            }, {} as any),
          })
        );
      }
    }
    const combinedRes = Result.combine(clinicalDataRes);
    if (combinedRes.isFailure) {
      return Result.fail(combinedRes.err as string);
    }
    return Result.ok(clinicalDataRes.map(res => res.val));
  }

  private createDataFieldResponses(
    data: DataFieldResponseDto[]
  ): Result<DataFieldResponse[]> {
    try {
      const fieldsRes = data.map(field => DataFieldResponse.create(field));
      const combinedRes = Result.combine(fieldsRes);
      if (combinedRes.isFailure) {
        return Result.fail(combinedRes.err as string);
      }
      return Result.ok(fieldsRes.map(res => res.val));
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  private validateDataFieldResponses(
    data: DataFieldResponse[]
  ): Promise<Result<void>> {
    return this.dataFieldValidationService.validate(data);
  }

  private createAnthropometricData(
    request: MakeNextIndependentDiagnosticRequest
  ): Result<AnthropometricData> {
    return AnthropometricData.create(request.anthropometric);
  }

  private getEvaluationContext(
    request: MakeNextIndependentDiagnosticRequest
  ): EvaluationContext {
    const context = request.context as Record<AnthroSystemCodes, number | Sex>;
    return {
      age_in_day: context[AnthroSystemCodes.AGE_IN_DAY] as number,
      age_in_month: context[AnthroSystemCodes.AGE_IN_MONTH] as number,
      age_in_year:
        (context[AnthroSystemCodes.AGE_IN_DAY] as number) / DAY_IN_YEARS,
      sex: context[AnthroSystemCodes.SEX] as Sex,
    };
  }
}
