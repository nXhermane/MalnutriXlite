import { ApplicationMapper } from '@shared';
import { MedicalRecord } from '../../../domain/next/models/aggregates';
import { MedicalRecordDto } from '../dtos/MedicalRecordDto';

export class MedicalRecordMapper
  implements ApplicationMapper<MedicalRecord, MedicalRecordDto>
{
  toResponse(entity: MedicalRecord): MedicalRecordDto {
    return {
      id: entity.id,
      patientId: entity.getPatientId(),
      anthropometricData: entity.getAnthropometricData().map(record => ({
        id: record.id,
        code: record.code.unpack(),
        value: record.value,
        unit: record.unit.unpack(),
        context: record.context,
        recordedAt: record.recordedAt.unpack(),
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      })),
      biologicalData: entity.getBiologicalData().map(record => ({
        id: record.id,
        code: record.code.unpack(),
        value: record.value,
        unit: record.unit.unpack(),
        recordedAt: record.recordedAt.unpack(),
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      })),
      complicationData: entity.getComplicationData().map(record => ({
        id: record.id,
        code: record.code.unpack(),
        isPresent: record.isPresent,
        recordedAt: record.recordedAt.unpack(),
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      })),
      appetiteTests: entity.getAppetiteTest().map(record => ({
        id: record.id,
        amount: record.amount,
        productType: record.productType,
        fieldResponses: record.fieldResponses,
        recordedAt: record.recordAt.unpack(),
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      })),
      dataFieldsResponse: entity.getDataFields().map(record => ({
        id: record.id,
        code: record.code.unpack(),
        data: record.data,
        context: record.context,
        recordAt: record.recordAt.unpack(),
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      })),
      orienationResults: entity.getOrientationRecord().map(record => ({
        id: record.id,
        code: record.code.unpack(),
        treatmentPhase: record.treatmentPhase?.unpack() || null,
        recordedAt: record.recordedAt.unpack(),
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      })),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
