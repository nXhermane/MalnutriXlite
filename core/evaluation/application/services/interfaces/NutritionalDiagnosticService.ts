import { AggregateID, AppServiceResponse, Message } from '@shared';
import {
  AddNoteToNutritionalDiagnosticRequest,
  CorrectDiagnosticResultRequest,
  CreateNextNutritionalDiagnosticRequest,
  CreateNutritionalDiagnosticRequest,
  DeleteNutritionalDiagnosticRequest,
  GenerateDiagnosticResultRequest,
  GetNextNutritionalDiagnosticRequest,
  GetNutritionalDiagnosticRequest,
  MakeIndependantDiagnosticRequest,
  MakeNextIndependentDiagnosticRequest,
  NextGenerateDiagnosticResultRequest,
  UpdatePatientDiagnosticDataRequest,
} from '../../useCases';
import {
  NextNutritionalAssessmentResultDto,
  NextNutritionalDiagnosticDto,
  NutritionalAssessmentResultDto,
  NutritionalDiagnosticDto,
  PatientDiagnosticDataDto,
} from '../../dtos';

export interface INutritionalDiagnosticService {
  create(
    req: CreateNutritionalDiagnosticRequest
  ): Promise<AppServiceResponse<{ id: AggregateID }> | Message>;
  get(
    req: GetNutritionalDiagnosticRequest
  ): Promise<AppServiceResponse<NutritionalDiagnosticDto[]> | Message>;
  nextGenerateDiagnosticResult(
    req: NextGenerateDiagnosticResultRequest
  ): Promise<AppServiceResponse<NextNutritionalAssessmentResultDto> | Message>;
  createNext(
    req: CreateNextNutritionalDiagnosticRequest
  ): Promise<AppServiceResponse<{ id: AggregateID }> | Message>;
  getNext(
    req: GetNextNutritionalDiagnosticRequest
  ): Promise<AppServiceResponse<NextNutritionalDiagnosticDto[]> | Message>;
  updatePatientDiagnosticData(
    req: UpdatePatientDiagnosticDataRequest
  ): Promise<AppServiceResponse<PatientDiagnosticDataDto> | Message>;
  generateDiagnosticResult(
    req: GenerateDiagnosticResultRequest
  ): Promise<AppServiceResponse<NutritionalAssessmentResultDto> | Message>;
  correctDiagnosticResult(
    req: CorrectDiagnosticResultRequest
  ): Promise<AppServiceResponse<boolean> | Message>;
  addNotes(
    req: AddNoteToNutritionalDiagnosticRequest
  ): Promise<AppServiceResponse<void> | Message>;
  delete(
    req: DeleteNutritionalDiagnosticRequest
  ): Promise<AppServiceResponse<NutritionalDiagnosticDto> | Message>;
  makeIndependanteDiagnostic(
    req: MakeIndependantDiagnosticRequest
  ): Promise<AppServiceResponse<NutritionalAssessmentResultDto> | Message>;
  makeNextIndependentDiagnostic(
    req: MakeNextIndependentDiagnosticRequest
  ): Promise<AppServiceResponse<NextNutritionalAssessmentResultDto> | Message>;
}
