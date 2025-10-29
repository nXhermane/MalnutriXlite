import {
  AnthropometricDataContext,
  DataFieldResponseValue,
  TakenAmountInSachet,
  TakenAmountOfPot,
} from '@core/medical_record';
import { EntityPersistenceDto } from '../../../../shared';
import { AggregateID } from '@/core/shared';
import {
  APPETITE_TEST_PRODUCT_TYPE,
  CARE_PHASE_CODES,
  DATA_FIELD_CODE_TYPE,
} from '@/core/constants';
import { DataFieldContext } from '@/core/medical_record/domain/next';

export interface AnthropometricDataPersistenceDto extends EntityPersistenceDto {
  code: string;
  context: `${AnthropometricDataContext}`;
  recordedAt: string;
  unit: string;
  value: number;
}

export interface BiologicalDataPersistenceDto extends EntityPersistenceDto {
  code: string;
  recordedAt: string;
  unit: string;
  value: number;
}

export interface ComplicationDataPersistenceDto extends EntityPersistenceDto {
  code: string;
  recordedAt: string;
  isPresent: boolean;
}

export interface DataFieldResponsePersistenceDto extends EntityPersistenceDto {
  recordAt: string;
  code: DATA_FIELD_CODE_TYPE;
  data: DataFieldResponseValue;
  context: DataFieldContext;
}

export interface AppetiteTestRecordPersistenceDto extends EntityPersistenceDto {
  amount: TakenAmountOfPot | TakenAmountInSachet;
  productType: APPETITE_TEST_PRODUCT_TYPE;
  fieldResponses: Record<DATA_FIELD_CODE_TYPE, DataFieldResponseValue>;
  recordAt: string;
}

export interface OrientationRecordPersistenceDto extends EntityPersistenceDto {
  code: string;
  treatmentPhase: CARE_PHASE_CODES | null;
  recordedAt: string;
}

// Next Medical Record - Only stores raw data, no clinical signs
export interface MedicalRecordPersistenceDto extends EntityPersistenceDto {
  patientId: AggregateID;
  anthropometricData: AnthropometricDataPersistenceDto[];
  biologicalData: BiologicalDataPersistenceDto[];
  complications: ComplicationDataPersistenceDto[];
  dataFieldsResponse: DataFieldResponsePersistenceDto[];
  appetiteTests: AppetiteTestRecordPersistenceDto[];
  orientationRecords: OrientationRecordPersistenceDto[];
}
