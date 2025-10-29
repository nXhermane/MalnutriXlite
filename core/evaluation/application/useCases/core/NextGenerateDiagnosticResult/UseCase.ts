import {
  ApplicationMapper,
  handleError,
  left,
  Result,
  right,
  UseCase,
  formatError,
  Sex,
  Factory,
} from '@/core/shared';
import { NextGenerateDiagnosticResultRequest } from './Request';
import { NextGenerateDiagnosticResultResponse } from './Response';
import { NextNutritionalAssessmentResultDto } from '../../../dtos';
import {
  AnthropometricData,
  BiologicalTestResult,
  CreateNextNutritionalDiagnosticProps,
  DAY_IN_YEARS,
  EvaluationContext,
  INextNutritionalAssessmentService,
  NextNutritionalAssessmentResult,
  NextNutritionalDiagnostic,
  NextNutritionalDiagnosticRepository,
} from '@/core/evaluation/domain';
import {
  NextMedicalRecordACL,
  NextPatientData,
} from '@/core/evaluation/domain/core/ports/secondary/acl';
import {
  DataFieldResponse,
  DataFieldResponseValue,
  IDataFieldValidatationService,
  NextClinicalDomain,
} from '@/core/evaluation/domain';
import { DATA_FIELD_CODE_TYPE, AnthroSystemCodes } from '@/core/constants';

export class NextGenerateDiagnosticResultUseCase
  implements
    UseCase<
      NextGenerateDiagnosticResultRequest,
      NextGenerateDiagnosticResultResponse
    >
{
  constructor(
    private readonly nextMedicalRecordACL: NextMedicalRecordACL,
    private readonly nextNutritionalAssessmentService: INextNutritionalAssessmentService,
    private readonly dataFieldValidationService: IDataFieldValidatationService,
    private readonly clinicalRefRepo: NextClinicalDomain.ClinicalSignReferenceRepository,
    private readonly nextNutritionalDiagnosticRepository: NextNutritionalDiagnosticRepository,
    private readonly factory: Factory<
      CreateNextNutritionalDiagnosticProps,
      NextNutritionalDiagnostic
    >,
    private mapper: ApplicationMapper<
      NextNutritionalAssessmentResult,
      NextNutritionalAssessmentResultDto
    >
  ) {}

  async execute(
    request: NextGenerateDiagnosticResultRequest
  ): Promise<NextGenerateDiagnosticResultResponse> {
    try {
      // Get NextNutritionalDiagnostic
      let diagnostic: NextNutritionalDiagnostic;
      try {
        diagnostic =
          await this.nextNutritionalDiagnosticRepository.getByIdOrPatientId(
            request.patientId
          );
      } catch (e) {
        // If diagnostic not found, create a new one
        const createResult = await this.factory.create({
          patientId: request.patientId,
        });
        if (createResult.isFailure) {
          return left(createResult);
        }
        diagnostic = createResult.val;
      }

      const patientDataRes = await this.nextMedicalRecordACL.getPatientData({
        patientId: request.patientId,
      });
      if (patientDataRes.isFailure) {
        return left(patientDataRes);
      }

      const context = this.getEvaluationContext(patientDataRes.val);
      const anthropometricRes = this.createAnthropometricData(
        patientDataRes.val
      );
      const clinicalDataRes = await this.createClinicalData(patientDataRes.val);
      const biologicalRes = this.createBiologicalResults(patientDataRes.val);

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

      // Save the result in the diagnostic
      diagnostic.saveDiagnostic(nextNutritionalAssessmentResult.val);

      // Persist the diagnostic
      await this.nextNutritionalDiagnosticRepository.save(diagnostic);

      return right(
        Result.ok(this.mapper.toResponse(nextNutritionalAssessmentResult.val))
      );
    } catch (e) {
      return left(handleError(e));
    }
  }

  private createBiologicalResults(
    patientData: NextPatientData
  ): Result<BiologicalTestResult[]> {
    const biologicalTestResultRes = patientData.biologicalData.map(testResult =>
      BiologicalTestResult.create(testResult)
    );
    const combinedResult = Result.combine(biologicalTestResultRes);
    if (combinedResult.isFailure)
      return Result.fail(combinedResult.err as string);
    return Result.ok(biologicalTestResultRes.map(res => res.val));
  }

  private async createClinicalData(
    patientData: NextPatientData
  ): Promise<Result<NextClinicalDomain.ClinicalData[]>> {
    const dataFieldResponseRes = this.createDataFieldResponses(
      patientData.dataFields
    );
    if (dataFieldResponseRes.isFailure) {
      return Result.fail(
        formatError(
          dataFieldResponseRes,
          NextGenerateDiagnosticResultUseCase.name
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
          NextGenerateDiagnosticResultUseCase.name
        )
      );
    }
    const fieldObj = dataFieldResponseRes.val.reduce(
      (acc: Record<string, DataFieldResponseValue>, current) => {
        acc[current.getCode()] = current.getValue();
        return acc;
      },
      {}
    );
    const clinicalRefs = await this.clinicalRefRepo.getAll();
    const clinicalDataRes = [];
    for (const ref of clinicalRefs) {
      const neededDataFields = ref.getNeededDataFields();
      if (neededDataFields.every(field => fieldObj[field.code] != undefined)) {
        clinicalDataRes.push(
          NextClinicalDomain.ClinicalData.create({
            code: ref.getCode(),
            data: neededDataFields.reduce<
              Record<DATA_FIELD_CODE_TYPE, DataFieldResponseValue>
            >(
              (acc, current) => {
                acc[current.code] = fieldObj[current.code];
                return acc;
              },
              {} as Record<DATA_FIELD_CODE_TYPE, DataFieldResponseValue>
            ),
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
    data: NextPatientData['dataFields']
  ): Result<DataFieldResponse[]> {
    try {
      const fieldsRes = data.map(field =>
        DataFieldResponse.create({
          code: field.code,
          value: field.data,
        })
      );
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
    patientData: NextPatientData
  ): Result<AnthropometricData> {
    return AnthropometricData.create({
      anthropometricMeasures: patientData.anthroData,
    });
  }

  private getEvaluationContext(
    patientData: NextPatientData
  ): EvaluationContext {
    // Assuming we need to extract age and sex from anthropometric data
    const ageInDay =
      patientData.anthroData.find(
        data => data.code === AnthroSystemCodes.AGE_IN_DAY
      )?.value ?? 0;
    const ageInMonth =
      patientData.anthroData.find(
        data => data.code === AnthroSystemCodes.AGE_IN_MONTH
      )?.value ?? 0;
    const sexValue = patientData.anthroData.find(
      data => data.code === AnthroSystemCodes.SEX
    )?.value;

    // Convert number to Sex enum
    let sex: Sex;
    switch (sexValue) {
      case 0:
        sex = Sex.MALE;
        break;
      case 1:
        sex = Sex.FEMALE;
        break;
      case 2:
        sex = Sex.OTHER;
        break;
      default:
        sex = Sex.MALE; // default fallback
    }

    return {
      age_in_day: ageInDay,
      age_in_month: ageInMonth,
      age_in_year: ageInDay / DAY_IN_YEARS,
      sex: sex,
    };
  }
}
