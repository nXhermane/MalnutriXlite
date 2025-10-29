import { AggregateID } from '@shared';
import {
  AnthropometricDataContext,
  DataFieldContext,
} from '../../../domain/next/models/types';
import {
  DataFieldResponseValue,
  TakenAmountInSachet,
  TakenAmountOfPot,
} from '@/core/medical_record/domain/next/models';
import { DATA_FIELD_CODE_TYPE } from '@/core/constants';

// DTOs d'entrée (primitives seulement)
export interface CreateMedicalRecordDto {
  patientId: string;
}

export interface CreateAnthropometricRecordDto {
  code: string;
  value: number;
  unit: string;
  context: AnthropometricDataContext;
  recordedAt?: string;
}

export interface CreateBiologicalValueRecordDto {
  code: string;
  value: number;
  unit: string;
  recordedAt?: string;
}

export interface CreateComplicationDataRecordDto {
  code: string;
  isPresent: boolean;
  recordedAt?: string;
}

export interface CreateDataFieldResponseDto {
  code: string;
  data: boolean | number | string | { unit: string; value: number };
  context: DataFieldContext;
  recordAt?: string;
}

export interface CreateAppetiteTestRecordDto {
  amount: TakenAmountInSachet | TakenAmountOfPot;
  productType: string;
  recordedAt?: string;
}

export interface CreateOrientationRecordDto {
  code: string;
  treatmentPhase: string | null;
  recordedAt?: string;
}

// DTOs composites pour les use cases
export interface AddDataToMedicalRecordDto {
  medicalRecordId: AggregateID;
  data: {
    anthropometricData?: CreateAnthropometricRecordDto[];
    biologicalData?: CreateBiologicalValueRecordDto[];
    complicationData?: CreateComplicationDataRecordDto[];
    dataFieldResponses?: CreateDataFieldResponseDto[];
    appetiteTests?: CreateAppetiteTestRecordDto[];
    orientationRecords?: CreateOrientationRecordDto[];
  };
}

// DTOs de sortie (avec ID et timestamps)
export interface MedicalRecordDto {
  id: AggregateID;
  patientId: AggregateID;
  anthropometricData: AnthropometricRecordDto[];
  biologicalData: BiologicalValueRecordDto[];
  complicationData: ComplicationDataRecordDto[];
  appetiteTests: AppetiteTestRecordDto[];
  dataFieldsResponse: DataFieldResponseDto[];
  orienationResults: OrientationRecordDto[];
  createdAt: string;
  updatedAt: string;
}

export interface AnthropometricRecordDto {
  id: AggregateID;
  code: string;
  value: number;
  unit: string;
  context: AnthropometricDataContext;
  recordedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface BiologicalValueRecordDto {
  id: AggregateID;
  code: string;
  value: number;
  unit: string;
  recordedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ComplicationDataRecordDto {
  id: AggregateID;
  code: string;
  isPresent: boolean;
  recordedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DataFieldResponseDto {
  id: AggregateID;
  code: string;
  data: boolean | number | string | { unit: string; value: number };
  context: DataFieldContext;
  recordAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppetiteTestRecordDto {
  id: AggregateID;
  amount: TakenAmountInSachet | TakenAmountOfPot;
  productType: string;
  fieldResponses: Record<DATA_FIELD_CODE_TYPE, DataFieldResponseValue>;
  recordedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrientationRecordDto {
  id: AggregateID;
  code: string;
  treatmentPhase: string | null;
  recordedAt: string;
  createdAt: string;
  updatedAt: string;
}
