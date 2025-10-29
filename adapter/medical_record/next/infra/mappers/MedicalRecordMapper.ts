import {
  DataFieldResponse,
  AnthropometricRecord,
  AppetiteTestRecord,
  BiologicalValueRecord,
  ComplicationDataRecord,
  OrientationRecord,
} from '@core/medical_record/domain/next';

import {
  InfrastructureMapper,
  Result,
  InfraMapToDomainError,
  formatError,
} from '@shared';
import { MedicalRecord } from '@core/medical_record/domain/next';
import {
  MedicalRecordPersistenceDto,
  AnthropometricDataPersistenceDto,
  BiologicalDataPersistenceDto,
  ComplicationDataPersistenceDto,
  DataFieldResponsePersistenceDto,
  AppetiteTestRecordPersistenceDto,
  OrientationRecordPersistenceDto,
} from '../dtos';

export class MedicalRecordInfraMapper
  implements InfrastructureMapper<MedicalRecord, MedicalRecordPersistenceDto>
{
  toPersistence(entity: MedicalRecord): MedicalRecordPersistenceDto {
    const {
      anthropometricData,
      biologicalData,
      complicationData: complications,
    } = entity.getProps();
    return {
      id: entity.id as string,
      patientId: entity.getPatientId(),
      anthropometricData: anthropometricData.map(anthrop => ({
        code: anthrop.getCode(),
        id: anthrop.id as string,
        context: anthrop.getContext(),
        recordedAt: anthrop.getRecordDate(),
        ...anthrop.getMeasurement(),
        updatedAt: anthrop.updatedAt,
        createdAt: anthrop.createdAt,
      })),
      biologicalData: biologicalData.map(test => ({
        code: test.getCode(),
        id: test.id as string,
        recordedAt: test.getRecordAt(),
        ...test.getMeasurement(),
        updatedAt: test.updatedAt,
        createdAt: test.createdAt,
      })),
      complications: complications.map(complication => ({
        code: complication.getCode(),
        id: complication.id as string,
        isPresent: complication.getIsPresent(),
        recordedAt: complication.getRecordAt(),
        updatedAt: complication.updatedAt,
        createdAt: complication.createdAt,
      })),
      dataFieldsResponse: entity.getDataFields().map(field => ({
        code: field.code.unpack(),
        id: field.id as string,
        data: field.data,
        recordAt: field.recordAt.unpack(),
        context: field.context,
        updatedAt: field.updatedAt,
        createdAt: field.createdAt,
      })),
      appetiteTests: entity.getAppetiteTest().map(test => ({
        id: test.id as string,
        amount: test.amount,
        productType: test.productType,
        fieldResponses: test.fieldResponses,
        recordAt: test.recordAt.unpack(),
        updatedAt: test.updatedAt,
        createdAt: test.createdAt,
      })),
      orientationRecords: entity.getOrientationRecord().map(record => ({
        id: record.id as string,
        code: record.code.unpack(),
        treatmentPhase: record.treatmentPhase
          ? record.treatmentPhase.unpack()
          : null,
        recordedAt: record.recordedAt.unpack(),
        updatedAt: record.updatedAt,
        createdAt: record.createdAt,
      })),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  toDomain(record: MedicalRecordPersistenceDto): MedicalRecord {
    const anthropometricDataResults = record.anthropometricData.map(anthrop =>
      this.createAnthropometricRecord(anthrop)
    );
    const biologicalDataResults = record.biologicalData.map(test =>
      this.createBiologicalValueRecord(test)
    );
    const complicationResults = record.complications.map(complication =>
      this.createComplicationDataRecord(complication)
    );
    const dataFieldsResults = record.dataFieldsResponse.map(field =>
      this.createDataFieldResponse(field)
    );
    const appetiteTestResults = record.appetiteTests.map(test =>
      this.createAppetiteTestRecord(test)
    );
    const orientationRecordResults = record.orientationRecords.map(record =>
      this.createOrientationRecord(record)
    );

    // Combine all results
    const combinedRes = Result.combine([
      ...anthropometricDataResults,
      ...biologicalDataResults,
      ...complicationResults,
      ...dataFieldsResults,
      ...appetiteTestResults,
      ...orientationRecordResults,
    ]);

    if (combinedRes.isFailure) {
      throw new InfraMapToDomainError(
        formatError(combinedRes, MedicalRecordInfraMapper.name)
      );
    }

    return new MedicalRecord({
      id: record.id,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      props: {
        patientId: record.patientId,
        anthropometricData: anthropometricDataResults.map(r => r.val),
        biologicalData: biologicalDataResults.map(r => r.val),
        complications: complicationResults.map(r => r.val),
        complicationData: complicationResults.map(r => r.val),
        dataFieldsResponse: dataFieldsResults.map(r => r.val),
        appetiteTests: appetiteTestResults.map(r => r.val),
        orienationResults: orientationRecordResults.map(r => r.val),
      },
    });
  }

  private createAnthropometricRecord(
    anthrop: AnthropometricDataPersistenceDto
  ): Result<AnthropometricRecord> {
    const anthropRes = AnthropometricRecord.create(
      {
        code: anthrop.code,
        context: anthrop.context,
        recordedAt: anthrop.recordedAt,
        unit: anthrop.unit,
        value: anthrop.value,
      },
      anthrop.id
    );
    if (anthropRes.isFailure) {
      throw new InfraMapToDomainError(
        formatError(anthropRes, MedicalRecordInfraMapper.name)
      );
    }
    const { id, updatedAt, createdAt, ...props } = anthropRes.val.getProps();
    return Result.ok(
      new AnthropometricRecord({
        id: anthrop.id,
        createdAt: anthrop.createdAt,
        updatedAt: anthrop.updatedAt,
        props,
      })
    );
  }

  private createBiologicalValueRecord(
    test: BiologicalDataPersistenceDto
  ): Result<BiologicalValueRecord> {
    const bioRes = BiologicalValueRecord.create(
      {
        code: test.code,
        recordedAt: test.recordedAt,
        unit: test.unit,
        value: test.value,
      },
      test.id
    );
    if (bioRes.isFailure) {
      throw new InfraMapToDomainError(
        formatError(bioRes, MedicalRecordInfraMapper.name)
      );
    }
    const { id, updatedAt, createdAt, ...props } = bioRes.val.getProps();
    return Result.ok(
      new BiologicalValueRecord({
        id: test.id,
        createdAt: test.createdAt,
        updatedAt: test.updatedAt,
        props,
      })
    );
  }

  private createComplicationDataRecord(
    complication: ComplicationDataPersistenceDto
  ): Result<ComplicationDataRecord> {
    const compRes = ComplicationDataRecord.create(
      {
        code: complication.code,
        recordedAt: complication.recordedAt,
        isPresent: complication.isPresent,
      },
      complication.id
    );
    if (compRes.isFailure) {
      throw new InfraMapToDomainError(
        formatError(compRes, MedicalRecordInfraMapper.name)
      );
    }
    const { id, updatedAt, createdAt, ...props } = compRes.val.getProps();
    return Result.ok(
      new ComplicationDataRecord({
        id: complication.id,
        createdAt: complication.createdAt,
        updatedAt: complication.updatedAt,
        props,
      })
    );
  }

  private createDataFieldResponse(
    field: DataFieldResponsePersistenceDto
  ): Result<DataFieldResponse> {
    const fieldRes = DataFieldResponse.create(
      {
        code: field.code,
        data: field.data,
        recordAt: field.recordAt,
      },
      field.id
    );
    if (fieldRes.isFailure) {
      throw new InfraMapToDomainError(
        formatError(fieldRes, MedicalRecordInfraMapper.name)
      );
    }
    const { id, updatedAt, createdAt, ...props } = fieldRes.val.getProps();
    return Result.ok(
      new DataFieldResponse({
        id: field.id,
        createdAt: field.createdAt,
        updatedAt: field.updatedAt,
        props,
      })
    );
  }

  private createAppetiteTestRecord(
    test: AppetiteTestRecordPersistenceDto
  ): Result<AppetiteTestRecord> {
    const appetiteRes = AppetiteTestRecord.create(
      {
        amount: test.amount,
        productType: test.productType,
        fieldResponses: test.fieldResponses,
        recordAt: test.recordAt,
      },
      test.id
    );
    if (appetiteRes.isFailure) {
      throw new InfraMapToDomainError(
        formatError(appetiteRes, MedicalRecordInfraMapper.name)
      );
    }
    const { id, updatedAt, createdAt, ...props } = appetiteRes.val.getProps();
    return Result.ok(
      new AppetiteTestRecord({
        id: test.id,
        createdAt: test.createdAt,
        updatedAt: test.updatedAt,
        props,
      })
    );
  }

  private createOrientationRecord(
    record: OrientationRecordPersistenceDto
  ): Result<OrientationRecord> {
    const orientationRes = OrientationRecord.create(
      {
        code: record.code,
        treatmentPhase: record.treatmentPhase,
        recordedAt: record.recordedAt,
      },
      record.id
    );
    if (orientationRes.isFailure) {
      throw new InfraMapToDomainError(
        formatError(orientationRes, MedicalRecordInfraMapper.name)
      );
    }
    const { id, updatedAt, createdAt, ...props } =
      orientationRes.val.getProps();
    return Result.ok(
      new OrientationRecord({
        id: record.id,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
        props,
      })
    );
  }
}
