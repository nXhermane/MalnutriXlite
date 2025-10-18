import {
  AclAppetiteTestData,
  NextMedicalRecordACL,
  NextPatientData,
} from "../evaluation";
import { IMedicalRecordService } from "../medical_record/application/next/services/interfaces";
import { Result } from "../shared/core";
import { AggregateID, DomainDateTime } from "../shared/domain";
import { handleError } from "../shared/exceptions";
import { APPETITE_TEST_PRODUCT_TYPE, DATA_FIELD_CODE_TYPE } from "../constants";

export class NextMedicalRecordACLImpl implements NextMedicalRecordACL {
  constructor(private readonly medicalRecordService: IMedicalRecordService) {}

  async getPatientData(data: {
    patientId: AggregateID;
  }): Promise<Result<NextPatientData>> {
    try {
      const result = await this.medicalRecordService.get({
        patientIdOrMedicalRecordId: data.patientId,
      });
      if ("content" in result) {
        const _errorContent = JSON.parse(result.content);
        return Result.fail(_errorContent);
      }
      const medicalRecord = result.data;
      const anthroData = this.getLastValues(
        medicalRecord.anthropometricData
      ).map(({ id, recordedAt, context, ...props }) => props);
      const biologicalData = this.getLastValues(
        medicalRecord.biologicalData
      ).map(({ id, recordedAt, ...props }) => props);
      const dataFields = this.getLastValues(
        medicalRecord.dataFieldsResponse
      ).map(({ id, recordAt, ...props }) => ({
        code: props.code as DATA_FIELD_CODE_TYPE,
        data: props.data,
      }));
      return Result.ok({
        anthroData,
        biologicalData,
        dataFields,
      });
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  async getAllAppetiteTestData(data: {
    patientId: AggregateID;
  }): Promise<Result<AclAppetiteTestData[]>> {
    try {
      const result = await this.medicalRecordService.get({
        patientIdOrMedicalRecordId: data.patientId,
      });
      if ("content" in result) {
        const _errorContent = JSON.parse(result.content);
        return Result.fail(_errorContent);
      }
      const medicalRecord = result.data;
      const appetiteTestData = medicalRecord.appetiteTests.map(test => ({
        id: test.id,
        amount: test.amount,
        productType: test.productType as APPETITE_TEST_PRODUCT_TYPE,
        fieldResponses: test.fieldResponses,
        recordedAt: test.recordedAt,
      }));
      return Result.ok(
        appetiteTestData.sort(
          (a, b) =>
            new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
        )
      );
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  async getPatientDataBefore(data: {
    patientId: AggregateID;
    date: DomainDateTime;
  }): Promise<Result<NextPatientData>> {
    try {
      const result = await this.medicalRecordService.get({
        patientIdOrMedicalRecordId: data.patientId,
      });
      if ("content" in result) {
        const _errorContent = JSON.parse(result.content);
        return Result.fail(_errorContent);
      }
      const medicalRecord = result.data;
      const anthroData = this.getLastValues(
        this.getAllValueBefore(medicalRecord.anthropometricData, data.date)
      ).map(({ id, recordedAt, context, ...props }) => props);
      const biologicalData = this.getLastValues(
        this.getAllValueBefore(medicalRecord.biologicalData, data.date)
      ).map(({ id, recordedAt, ...props }) => props);
      const dataFields = this.getLastValues(
        this.getAllValueBefore(medicalRecord.dataFieldsResponse, data.date)
      ).map(({ id, recordAt, ...props }) => ({
        code: props.code as DATA_FIELD_CODE_TYPE,
        data: props.data,
      }));
      return Result.ok({
        anthroData,
        biologicalData,
        dataFields,
      });
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  private getLastValues<T extends { code: string; recordedAt?: string; recordAt?: string }>(
    array: T[]
  ): T[] {
    return Object.values(
      array.reduce((acc: { [code: string]: T }, current) => {
        const key = current.code;
        const recordedAt = current.recordedAt || current.recordAt;
        if (!recordedAt) return acc;
        if (
          !acc[key] ||
          new Date(acc[key].recordedAt || acc[key].recordAt || '').getTime() <=
            new Date(recordedAt).getTime()
        )
          acc[current.code] = current;
        return acc;
      }, {})
    );
  }

  private getAllValueBefore<T extends { code: string; recordedAt?: string; recordAt?: string }>(
    array: T[],
    date: DomainDateTime
  ): T[] {
    return array.filter(value => {
      const recordedAt = value.recordedAt || value.recordAt;
      return recordedAt && new Date(recordedAt).getTime() < date.getTimestamp();
    });
  }
}