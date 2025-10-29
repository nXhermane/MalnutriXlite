import { AggregateID, DomainDateTime } from '@shared';

export type GetLatestValuesUntilDateRequest = {
  medicalRecordId: AggregateID;
  date?: DomainDateTime;
};
