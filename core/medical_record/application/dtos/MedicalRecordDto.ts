import { AggregateID } from "@shared";
import {
  CreateAnthropometricRecord,
  CreateAppetiteTestRecord,
  CreateBiologicalValueRecord,
  CreateClinicalSignDataRecord,
  CreateComplicationDataRecord,
  CreateOrientationRecord,
} from "../../domain/models/entities";
import { CreateDataFieldResponse } from "../../domain";

export interface MedicalRecordDto {
  id: AggregateID;
  patientId: AggregateID;
  anthropometricData: (CreateAnthropometricRecord & {
    recordedAt: string;
    id: AggregateID;
    updatedAt: string;

  })[];
  biologicalData: (CreateBiologicalValueRecord & {
    recordedAt: string;
    id: AggregateID;
    updatedAt: string;
  })[];
  clinicalData: (CreateClinicalSignDataRecord & {
    recordedAt: string;
    id: AggregateID;
    updatedAt: string;
  })[];
  dataFieldResponse: (Omit<CreateDataFieldResponse, "recordAt"> & {
    recordedAt: string;
    id: AggregateID;
    updatedAt: string;
  })[];
  appetiteTests: (Omit<CreateAppetiteTestRecord, "recordAt"> & {
    recordedAt: string;
    id: AggregateID;
    updatedAt: string;
  })[];
  complicationData: (CreateComplicationDataRecord & {
    recordedAt: string;
    id: AggregateID;
    updatedAt: string;
  })[];
  orientationRecords: (CreateOrientationRecord & {
    recordedAt: string;
    id: AggregateID;
  })[];
  updatedAt: string;
  createdAt: string;
}
