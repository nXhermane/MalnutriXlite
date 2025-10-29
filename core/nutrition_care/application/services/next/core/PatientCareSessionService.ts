import { AppServiceResponse, Message, UseCase, AggregateID } from '@shared';
import { IPatientCareSessionServiceNext } from '../../interfaces';
import {
  GetPatientCareSessionRequest,
  GetPatientCareSessionResponse,
} from '../../../useCases/next/core/patientCareSession';
import { PatientCareSessionAggregateDto } from '../../../dtos/next/core';
import {
  GetPatientCareSessionStatusRequest,
  GetPatientCareSessionStatusResponse,
} from '../../../useCases/next/core/patient/GetPatientCareSessionStatus';
import {
  CreatePatientCareSessionRequest,
  CreatePatientCareSessionResponse,
} from '../../../useCases/next/core/patient/CreatePatientCareSession';
import {
  GenerateInitialPatientOrientationRequest,
  GenerateInitialPatientOrientationResponse,
  GenerateInitialPatientOrientationResultDto,
} from '../../../useCases/next/core/patient/GenerateInitialPatientOrientation';
import { NextCore } from '@/core/nutrition_care/domain';

export interface PatientCareSessionServiceUseCases {
  getPatientCareSessionUC: UseCase<
    GetPatientCareSessionRequest,
    GetPatientCareSessionResponse
  >;
  getPatientCareSessionStatusUC: UseCase<
    GetPatientCareSessionStatusRequest,
    GetPatientCareSessionStatusResponse
  >;
  createPatientCareSessionUC: UseCase<
    CreatePatientCareSessionRequest,
    CreatePatientCareSessionResponse
  >;
  generateInitialPatientOrientationUC: UseCase<
    GenerateInitialPatientOrientationRequest,
    GenerateInitialPatientOrientationResponse
  >;
}

export class PatientCareSessionService
  implements IPatientCareSessionServiceNext
{
  constructor(private readonly ucs: PatientCareSessionServiceUseCases) {}

  async getPatientCareSession(
    req: GetPatientCareSessionRequest
  ): Promise<AppServiceResponse<PatientCareSessionAggregateDto> | Message> {
    const res = await this.ucs.getPatientCareSessionUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async getPatientCareSessionStatus(
    req: GetPatientCareSessionStatusRequest
  ): Promise<
    | AppServiceResponse<{
        sessionId: AggregateID;
        completionStatus: NextCore.DailyCareRecordStatus | undefined;
        pendingItems: { id: AggregateID; type: 'action' | 'task' }[];
        nextActions: NextCore.OrchestratorOperation[];
      }>
    | Message
  > {
    const res = await this.ucs.getPatientCareSessionStatusUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async createPatientCareSession(
    req: CreatePatientCareSessionRequest
  ): Promise<AppServiceResponse<{ sessionId: AggregateID }> | Message> {
    const res = await this.ucs.createPatientCareSessionUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async generateInitialPatientOrientation(
    req: GenerateInitialPatientOrientationRequest
  ): Promise<
    AppServiceResponse<GenerateInitialPatientOrientationResultDto> | Message
  > {
    const res = await this.ucs.generateInitialPatientOrientationUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }
}
