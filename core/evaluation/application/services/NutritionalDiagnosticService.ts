import { AggregateID, AppServiceResponse, Message, UseCase } from '@shared';
import {

  MakeNextIndependentDiagnosticRequest,
  MakeNextIndependentDiagnosticResponse,
} from '../useCases';
import { INutritionalDiagnosticService } from './interfaces';
import {
  NextNutritionalAssessmentResultDto,
 
} from '../dtos';

export interface NutritionalDiagnosticServiceUseCases {

  makeNextIndependentDiagnosticUC: UseCase<
    MakeNextIndependentDiagnosticRequest,
    MakeNextIndependentDiagnosticResponse
  >;
 
}

export class NutritionalDiagnosticService
  implements INutritionalDiagnosticService
{
  constructor(private readonly ucs: NutritionalDiagnosticServiceUseCases) {}
  
  async makeNextIndependentDiagnostic(
    req: MakeNextIndependentDiagnosticRequest
  ): Promise<AppServiceResponse<NextNutritionalAssessmentResultDto> | Message> {
    const res = await this.ucs.makeNextIndependentDiagnosticUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }
 
}
