import { AggregateID, AppServiceResponse, Message } from '@shared';
import {
  CreateMedicalRecordRequest,
  GetMedicalRecordRequest,
  UpdateMedicalRecordRequest,
  DeleteMedicalRecordRequest,
  DeleteDataFromNextMedicalRecordRequest,
  AddDataToMedicalRecordRequest,
  GetNormalizedAnthropometricDataRequest,
  GetLatestValuesUntilDateRequest,
} from '../../useCases/MedicalRecord';
import { MedicalRecordDto } from '../../dtos/MedicalRecordDto';
import { CreateAnthropometricRecord } from '../../../../domain/next';
import { GetLatestValuesUntilDateDto } from '../../useCases/MedicalRecord/GetLatestValuesUntilDate/Response';

export interface IMedicalRecordService {
  create(
    req: CreateMedicalRecordRequest
  ): Promise<AppServiceResponse<{ id: AggregateID }> | Message>;
  get(
    req: GetMedicalRecordRequest
  ): Promise<AppServiceResponse<MedicalRecordDto> | Message>;
  update(
    req: UpdateMedicalRecordRequest
  ): Promise<AppServiceResponse<void> | Message>;
  delete(
    req: DeleteMedicalRecordRequest
  ): Promise<AppServiceResponse<void> | Message>;
  deleteData(
    req: DeleteDataFromNextMedicalRecordRequest
  ): Promise<AppServiceResponse<void> | Message>;
  addData(
    req: AddDataToMedicalRecordRequest
  ): Promise<AppServiceResponse<void> | Message>;
  getNormalizeAnthropometricData(
    req: GetNormalizedAnthropometricDataRequest
  ): Promise<
    | AppServiceResponse<
        (CreateAnthropometricRecord & {
          recordedAt: string;
          id: AggregateID;
        })[]
      >
    | Message
  >;
  getLatestValuesUntilDate(
    req: GetLatestValuesUntilDateRequest
  ): Promise<AppServiceResponse<GetLatestValuesUntilDateDto> | Message>;
}
