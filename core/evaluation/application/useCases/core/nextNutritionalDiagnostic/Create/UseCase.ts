import {
  AggregateID,
  Factory,
  formatError,
  handleError,
  left,
  Result,
  right,
  UseCase,
} from '@shared';
import { CreateNextNutritionalDiagnosticRequest } from './Request';
import { CreateNextNutritionalDiagnosticResponse } from './Response';
import {
  CreateNextNutritionalDiagnosticProps,
  NextNutritionalDiagnostic,
  NextNutritionalDiagnosticRepository,
  PatientACL,
  PatientInfo,
} from '../../../../../domain';

export class CreateNextNutritionalDiagnosticUseCase
  implements
    UseCase<
      CreateNextNutritionalDiagnosticRequest,
      CreateNextNutritionalDiagnosticResponse
    >
{
  constructor(
    private readonly nextNutritionalDiagnosticFactory: Factory<
      CreateNextNutritionalDiagnosticProps,
      NextNutritionalDiagnostic
    >,
    private readonly repo: NextNutritionalDiagnosticRepository,
    private readonly patientACL: PatientACL
  ) {}
  async execute(
    request: CreateNextNutritionalDiagnosticRequest
  ): Promise<CreateNextNutritionalDiagnosticResponse> {
    try {
      const patientInfoResult = await this.getPatientInfo(request.patientId);
      if (patientInfoResult.isFailure) return left(patientInfoResult);

      const nextNutritionalDiagnostic =
        await this.nextNutritionalDiagnosticFactory.create({
          patientId: request.patientId,
        });
      if (nextNutritionalDiagnostic.isFailure)
        return left(nextNutritionalDiagnostic);
      await this.repo.save(nextNutritionalDiagnostic.val);
      return right(Result.ok({ id: nextNutritionalDiagnostic.val.id }));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
  private async getPatientInfo(
    patientId: AggregateID
  ): Promise<Result<PatientInfo>> {
    try {
      const patientRes = await this.patientACL.getPatientInfo(patientId);
      if (patientRes.isFailure)
        return Result.fail(
          formatError(patientRes, CreateNextNutritionalDiagnosticUseCase.name)
        );

      if (patientRes.val === null)
        return Result.fail(
          'Patient Not found. Please the diagnostic must be create for an existing patient'
        );
      return Result.ok(patientRes.val);
    } catch (e: unknown) {
      return handleError(e);
    }
  }
}
