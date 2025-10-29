import { AggregateID, AppServiceResponse, Message, UseCase } from '@shared';
import { IMedicalRecordService } from './interfaces';
import {
  AddDataToMedicalRecordRequest,
  AddDataToMedicalRecordResponse,
  CreateMedicalRecordRequest,
  CreateMedicalRecordResponse,
  DeleteDataFromNextMedicalRecordRequest,
  DeleteDataFromNextMedicalRecordResponse,
  DeleteMedicalRecordRequest,
  DeleteMedicalRecordResponse,
  GetLatestValuesUntilDateRequest,
  GetMedicalRecordRequest,
  GetMedicalRecordResponse,
  GetNormalizedAnthropometricDataRequest,
  GetNormalizedAnthropometricDataResponse,
  UpdateMedicalRecordRequest,
  UpdateMedicalRecordResponse,
} from '../useCases/MedicalRecord';
import { MedicalRecordDto } from '../dtos/MedicalRecordDto';
import { CreateAnthropometricRecord } from '../../../domain/next';
import {
  GetLatestValuesUntilDateDto,
  GetLatestValuesUntilDateResponse,
} from '../useCases/MedicalRecord/GetLatestValuesUntilDate/Response';

export interface MedicalRecordServiceUseCases {
  createUC: UseCase<CreateMedicalRecordRequest, CreateMedicalRecordResponse>;
  getUC: UseCase<GetMedicalRecordRequest, GetMedicalRecordResponse>;
  updateUC: UseCase<UpdateMedicalRecordRequest, UpdateMedicalRecordResponse>;
  deleteUC: UseCase<DeleteMedicalRecordRequest, DeleteMedicalRecordResponse>;
  deleteDataUC: UseCase<
    DeleteDataFromNextMedicalRecordRequest,
    DeleteDataFromNextMedicalRecordResponse
  >;
  addDataUC: UseCase<
    AddDataToMedicalRecordRequest,
    AddDataToMedicalRecordResponse
  >;
  getNormalizeAnthropDataUC: UseCase<
    GetNormalizedAnthropometricDataRequest,
    GetNormalizedAnthropometricDataResponse
  >;
  getLatestValuesUntilDate: UseCase<
    GetLatestValuesUntilDateRequest,
    GetLatestValuesUntilDateResponse
  >;
}

export class MedicalRecordService implements IMedicalRecordService {
  constructor(private readonly ucs: MedicalRecordServiceUseCases) {}

  async create(
    req: CreateMedicalRecordRequest
  ): Promise<AppServiceResponse<{ id: AggregateID }> | Message> {
    const res = await this.ucs.createUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async get(
    req: GetMedicalRecordRequest
  ): Promise<AppServiceResponse<MedicalRecordDto> | Message> {
    const res = await this.ucs.getUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async update(
    req: UpdateMedicalRecordRequest
  ): Promise<AppServiceResponse<void> | Message> {
    const res = await this.ucs.updateUC.execute(req);
    if (res.isRight()) return { data: void 0 };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async delete(
    req: DeleteMedicalRecordRequest
  ): Promise<AppServiceResponse<void> | Message> {
    const res = await this.ucs.deleteUC.execute(req);
    if (res.isRight()) return { data: void 0 };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async deleteData(
    req: DeleteDataFromNextMedicalRecordRequest
  ): Promise<AppServiceResponse<void> | Message> {
    const res = await this.ucs.deleteDataUC.execute(req);
    if (res.isRight()) return { data: void 0 };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async addData(
    req: AddDataToMedicalRecordRequest
  ): Promise<AppServiceResponse<void> | Message> {
    const res = await this.ucs.addDataUC.execute(req);
    if (res.isRight()) return { data: void 0 };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async getNormalizeAnthropometricData(
    req: GetNormalizedAnthropometricDataRequest
  ): Promise<
    | AppServiceResponse<
        (CreateAnthropometricRecord & {
          recordedAt: string;
          id: AggregateID;
        })[]
      >
    | Message
  > {
    const res = await this.ucs.getNormalizeAnthropDataUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

  async getLatestValuesUntilDate(
    req: GetLatestValuesUntilDateRequest
  ): Promise<AppServiceResponse<GetLatestValuesUntilDateDto> | Message> {
    const res = await this.ucs.getLatestValuesUntilDate.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }
}
