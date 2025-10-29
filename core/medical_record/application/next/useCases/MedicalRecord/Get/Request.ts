import { AggregateID } from '@shared';

export type GetMedicalRecordRequest = {
  patientIdOrMedicalRecordId: AggregateID;
};
