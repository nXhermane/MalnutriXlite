import { Either, ExceptionBase, Result } from '@shared';
import {
  CreateAnthropometricRecordDto,
  CreateBiologicalValueRecordDto,
  CreateDataFieldResponseDto,
  CreateComplicationDataRecordDto,
} from '../../../dtos/MedicalRecordDto';
import { APPETITE_TEST_RESULT_CODES } from '@/core/evaluation';

export type GetLatestValuesUntilDateResponse = Either<
  ExceptionBase | unknown,
  Result<GetLatestValuesUntilDateDto>
>;

export type GetLatestValuesUntilDateDto = {
  anthropometric: CreateAnthropometricRecordDto[];
  biological: CreateBiologicalValueRecordDto[];
  dataFields: CreateDataFieldResponseDto[];
  complications: CreateComplicationDataRecordDto[];
  appetiteTest?: {
    code: string;
    result: APPETITE_TEST_RESULT_CODES;
  };
};
