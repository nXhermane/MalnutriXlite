import { APPETITE_TEST_PRODUCT_TYPE, CARE_PHASE_CODES } from '@/core/constants';
import {
  DataFieldContext,
  TakenAmountInSachet,
  TakenAmountOfPot,
} from '@/core/medical_record/domain/next';
import { AggregateID } from '@shared';

export interface UpdateAnthropometricData {
  id: AggregateID;
  measurement: {
    value: number;
    unit: string;
  };
  context?: string;
}

export interface UpdateBiologicalData {
  id: AggregateID;
  measurement: {
    value: number;
    unit: string;
  };
}

export interface UpdateComplicationData {
  id: AggregateID;
  isPresent: boolean;
}

export interface UpdateDataFieldData {
  id: AggregateID;
  data: boolean | number | string | { unit: string; value: number };
  context?: DataFieldContext;
}

export interface UpdateAppetiteTestData {
  id: AggregateID;
  data: {
    amount: TakenAmountInSachet | TakenAmountOfPot;
    productType: APPETITE_TEST_PRODUCT_TYPE;
  };
}

export interface UpdateOrientationData {
  id: AggregateID;
  data: {
    code?: string;
    treatmentPhase?: CARE_PHASE_CODES | null;
  };
}

export type UpdateMedicalRecordRequest = {
  medicalRecordId: AggregateID;
  data: {
    anthropometricData?: UpdateAnthropometricData[];
    biologicalData?: UpdateBiologicalData[];
    complicationData?: UpdateComplicationData[];
    dataFieldResponses?: UpdateDataFieldData[];
    appetiteTests?: UpdateAppetiteTestData[];
    orientationRecords?: UpdateOrientationData[];
  };
};
