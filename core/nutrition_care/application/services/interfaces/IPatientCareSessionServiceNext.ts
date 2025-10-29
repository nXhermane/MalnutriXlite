import { AggregateID, AppServiceResponse, Message } from '@shared';
import { GetPatientCareSessionRequest } from '../../useCases/next/core/patientCareSession';
import { PatientCareSessionAggregateDto } from '../../dtos/next/core';
import {
  CreatePatientCareSessionRequest,
  GetPatientCareSessionStatusRequest,
} from '../../useCases/next';
import {
  GenerateInitialPatientOrientationRequest,
  GenerateInitialPatientOrientationResultDto,
} from '../../useCases/next/core/patient/GenerateInitialPatientOrientation';
import { NextCore } from '@/core/nutrition_care/domain';

export interface IPatientCareSessionServiceNext {
  getPatientCareSession(
    req: GetPatientCareSessionRequest
  ): Promise<AppServiceResponse<PatientCareSessionAggregateDto> | Message>;
  getPatientCareSessionStatus(req: GetPatientCareSessionStatusRequest): Promise<
    | AppServiceResponse<{
        sessionId: AggregateID;
        completionStatus: NextCore.DailyCareRecordStatus | undefined;
        pendingItems: { id: AggregateID; type: 'action' | 'task' }[];
        nextActions: NextCore.OrchestratorOperation[];
      }>
    | Message
  >;

  createPatientCareSession(
    req: CreatePatientCareSessionRequest
  ): Promise<AppServiceResponse<{ sessionId: AggregateID }> | Message>;

  generateInitialPatientOrientation(
    req: GenerateInitialPatientOrientationRequest
  ): Promise<
    AppServiceResponse<GenerateInitialPatientOrientationResultDto> | Message
  >;
}
