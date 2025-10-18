
import { AggregateID, Repository } from "@shared";
import { MedicalRecord } from "../../../models";

export interface MedicalRecordRepository
  extends Omit<Repository<MedicalRecord>, "getById"> {
  getByPatientIdOrID(patientIdOrId: AggregateID): Promise<MedicalRecord>;
  remove(medicalRecord: MedicalRecord): Promise<void>;
}