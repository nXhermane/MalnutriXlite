import { AppServiceResponse, Message } from '@shared';
import {
  NextNutritionalAssessmentResultDto,
} from '../../dtos';
import { MakeNextIndependentDiagnosticRequest } from '../../useCases';

export interface INutritionalDiagnosticService {
 
  makeNextIndependentDiagnostic(
    req: MakeNextIndependentDiagnosticRequest
  ): Promise<AppServiceResponse<NextNutritionalAssessmentResultDto> | Message>;
}
