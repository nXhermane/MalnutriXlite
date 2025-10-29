import {
  formatError,
  handleError,
  left,
  Result,
  right,
  SystemCode,
  UseCase,
} from '@/core/shared';
import { MakeClinicalInterpretationRequest } from './Request';
import { MakeClinicalInterpretationResponse } from './Response';
import { NextClinicalDomain } from '@/core/evaluation/domain';

export class MakeClinicalInterpretationUseCase
  implements
    UseCase<
      MakeClinicalInterpretationRequest,
      MakeClinicalInterpretationResponse
    >
{
  constructor(
    private readonly clinicalDataInterpretorService: NextClinicalDomain.IClinicalInterpretationService
  ) {}

  async execute(
    request: MakeClinicalInterpretationRequest
  ): Promise<MakeClinicalInterpretationResponse> {
    try {
      const clinicalEvaluationResultRes = this.createClinicalEvaluations(
        request.data
      );
      if (clinicalEvaluationResultRes.isFailure) {
        return left(clinicalEvaluationResultRes);
      }
      const interpretationResult =
        await this.clinicalDataInterpretorService.interpret(
          clinicalEvaluationResultRes.val,
          request.context
        );
      if (interpretationResult.isFailure) {
        return left(interpretationResult);
      }
      return right(
        Result.ok(
          interpretationResult.val.map(interpretation => ({
            recommendedTests: interpretation.getRecommendedTests(),
            signCode: interpretation.getSignCode(),
            suspectedNutrients: interpretation.getSuspectedNutrients(),
          }))
        )
      );
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }

  private createClinicalEvaluations(
    data: MakeClinicalInterpretationRequest['data']
  ): Result<NextClinicalDomain.ClinicalEvaluationResult[]> {
    const clinicalEvaluationResults = [];
    for (const evaluationResult of data) {
      const codeRes = SystemCode.create(evaluationResult.code);
      if (codeRes.isFailure) {
        return Result.fail(
          formatError(codeRes, MakeClinicalInterpretationUseCase.name)
        );
      }
      const isPresent = evaluationResult.isPresent;
      clinicalEvaluationResults.push({
        code: codeRes.val,
        isPresent: evaluationResult.isPresent,
      });
    }
    return Result.ok(clinicalEvaluationResults);
  }
}
