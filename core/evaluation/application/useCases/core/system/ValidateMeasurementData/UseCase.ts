import {
  AggregateID,
  Birthday,
  formatError,
  Gender,
  handleError,
  left,
  Result,
  right,
  UseCase,
} from '@shared';
import { ValidateMeasurementsRequest } from './Request';
import { ValidateMeasurementsResponse } from './Response';
import {
  AnthropometricData,
  BiologicalTestResult,
  ClinicalData,
  DataFieldResponse,
  IDataFieldValidatationService,
  IPatientDataValidationService,
  NutritionalDiagnosticRepository,
  PatientDiagnosticData,
  ValidateResult,
} from '../../../../../domain';

type MeasurementsData = {
  anthropometricData: AnthropometricData;
  clinicalData: ClinicalData;
  biologicalResults: BiologicalTestResult[];
  dataFields: DataFieldResponse[];
};
export class ValidateMeasurementsUseCase
  implements UseCase<ValidateMeasurementsRequest, ValidateMeasurementsResponse>
{
  constructor(
    private readonly nutritionalDiagnosticRepo: NutritionalDiagnosticRepository,
    private readonly patientValidationService: IPatientDataValidationService,
    private readonly dataFieldValidationService: IDataFieldValidatationService
  ) {}

  async execute(
    request: ValidateMeasurementsRequest
  ): Promise<ValidateMeasurementsResponse> {
    try {
      const nutritionalDiagnostic =
        await this.nutritionalDiagnosticRepo.getByIdOrPatientId(
          request.patientId
        );
      const { id, gender, birthday, clinicalSigns } = nutritionalDiagnostic
        .getPatientData()
        .getProps();

      const measuresResult = await this.buildMeasurements(request);
      if (measuresResult.isFailure) return left(measuresResult);

      const patientData = this.buildPatientData(
        id,
        gender,
        birthday,
        measuresResult.val
      );
      const patientDataValidationResult =
        await this.validatePatientData(patientData);
      const dataFieldsValidationResult =
        await this.dataFieldValidationService.validate(
          measuresResult.val.dataFields
        );
      const combinedRes = Result.combine([
        patientDataValidationResult,
        dataFieldsValidationResult as any,
      ]);
      if (combinedRes.isFailure) {
        return left(combinedRes);
      }
      const isValid =
        patientDataValidationResult.val.isValid &&
        dataFieldsValidationResult.isSuccess;
      return right(Result.ok(isValid));
    } catch (error) {
      return left(handleError(error));
    }
  }

  private async buildMeasurements(
    request: ValidateMeasurementsRequest
  ): Promise<Result<MeasurementsData>> {
    const anthropometricData = AnthropometricData.create({
      anthropometricMeasures: request.anthropometricData.data,
    });

    const clinicalData = ClinicalData.create({
      clinicalSigns: request.clinicalData,
    });

    const biologicalData = request.biologicalTestResults.map(
      BiologicalTestResult.create
    );
    const dataFieldsRes = request.dataFields.map(props =>
      DataFieldResponse.create(props)
    );
    const combinedRes = Result.combine([
      anthropometricData,
      clinicalData,
      ...biologicalData,
      ...dataFieldsRes,
    ]);

    if (combinedRes.isFailure)
      return Result.fail(
        formatError(combinedRes, ValidateMeasurementsUseCase.name)
      );

    return Result.ok({
      anthropometricData: anthropometricData.val,
      clinicalData: clinicalData.val,
      biologicalResults: biologicalData.map(r => r.val),
      dataFields: dataFieldsRes.map(r => r.val),
    });
  }

  private buildPatientData(
    id: AggregateID,
    gender: Gender,
    birthday: Birthday,
    measurements: MeasurementsData
  ): PatientDiagnosticData {
    return new PatientDiagnosticData({
      id,
      props: {
        gender,
        birthday,
        anthropMeasures: measurements.anthropometricData,
        biologicalTestResults: measurements.biologicalResults,
        clinicalSigns: measurements.clinicalData,
      },
    });
  }

  private async validatePatientData(
    patientData: PatientDiagnosticData
  ): Promise<Result<ValidateResult>> {
    return this.patientValidationService.validate(patientData);
  }
}
