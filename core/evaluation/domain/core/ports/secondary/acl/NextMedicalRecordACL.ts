import { DATA_FIELD_CODE_TYPE } from "@/core/constants";
import { DataFieldResponseValue } from "@/core/medical_record/domain/next";
import { AggregateID, DomainDateTime, Result } from "@/core/shared";
import { AclAppetiteTestData } from "./MedicalRecordACL";

export interface NextPatientData {
    anthroData: { code: string; value: number; unit: string }[];
    biologicalData: { code: string; value: number; unit: string }[];
    dataFields: { code: DATA_FIELD_CODE_TYPE; data: DataFieldResponseValue }[];
}


export interface NextMedicalRecordACL {
    getPatientData(data: {
        patientId: AggregateID;
    }): Promise<Result<NextPatientData>>;
    getAllAppetiteTestData(data: {
        patientId: AggregateID;
    }): Promise<Result<AclAppetiteTestData[]>>;
    getPatientDataBefore(data: {
        patientId: AggregateID;
        date: DomainDateTime;
    }): Promise<Result<NextPatientData>>;
}