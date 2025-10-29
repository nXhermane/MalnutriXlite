import { AggregateID } from '@shared';

export type DeleteDataFromNextMedicalRecordRequest = {
  medicalRecordId: AggregateID;
  data: Partial<{
    anthropometricData: AggregateID[];
    biologicalData: AggregateID[];
    complicationData: AggregateID[];
    dataFields: AggregateID[];
    appetiteTests: AggregateID[];
    orientationRecords: AggregateID[];
  }>;
};
