import {
  ApplicationMapper,
  handleError,
  left,
  Result,
  right,
  UseCase,
} from '@shared';
import { GetNextNutritionalDiagnosticRequest } from './Request';
import { GetNextNutritionalDiagnosticResponse } from './Response';
import {
  NextNutritionalDiagnostic,
  NextNutritionalDiagnosticRepository,
} from '../../../../../domain';
import { NextNutritionalDiagnosticDto } from '../../../../dtos';

export class GetNextNutritionalDiagnosticUseCase
  implements
    UseCase<
      GetNextNutritionalDiagnosticRequest,
      GetNextNutritionalDiagnosticResponse
    >
{
  constructor(
    private readonly nextNutritionalDiagnosticRepo: NextNutritionalDiagnosticRepository,
    private readonly mapper: ApplicationMapper<
      NextNutritionalDiagnostic,
      NextNutritionalDiagnosticDto
    >
  ) {}
  async execute(
    request: GetNextNutritionalDiagnosticRequest
  ): Promise<GetNextNutritionalDiagnosticResponse> {
    try {
      const nextNutritionalDiagnostics = [];
      if (request.patientIdOrId) {
        nextNutritionalDiagnostics.push(
          await this.nextNutritionalDiagnosticRepo.getByIdOrPatientId(
            request.patientIdOrId
          )
        );
      } else {
        // CHECK: Verifier si c'est bien judicieux de le faire de la sorte ou bien de retourner tout
        nextNutritionalDiagnostics.push();
      }
      return right(
        Result.ok(
          nextNutritionalDiagnostics.map(nextNutritionalDiagnostic =>
            this.mapper.toResponse(nextNutritionalDiagnostic)
          )
        )
      );
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }
}
