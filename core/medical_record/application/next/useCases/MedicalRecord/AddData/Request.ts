import { DATA_FIELD_CODE_TYPE } from '@/core/constants';
import {
  AnthropometricDataContext,
  DataFieldContext,
} from '@/core/medical_record/domain/next';
import { AggregateID } from '@shared';

export type AddDataToMedicalRecordRequest = {
  medicalRecordId: AggregateID;
  data: {
    anthropometricData?: {
      code: string;
      value: number;
      unit: string;
      context?: AnthropometricDataContext;
    }[];
    biologicalData?: {
      code: string;
      value: number;
      unit: string;
    }[];
    complicationData?: {
      code: string;
      isPresent: boolean;
    }[];
    dataFieldResponses?: {
      code: DATA_FIELD_CODE_TYPE;
      data: boolean | number | string | { unit: string; value: number };
      context?: DataFieldContext;
    }[];
    appetiteTests?: {
      amount: { unit: string; value: number } | { unit: string; value: number };
      productType: string;
    }[];
    orientationRecords?: {
      code: string;
      treatmentPhase?: string | null;
    }[];
  };
};
