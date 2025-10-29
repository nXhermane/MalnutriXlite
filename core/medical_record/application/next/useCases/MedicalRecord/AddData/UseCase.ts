import {
  GenerateUniqueId,
  handleError,
  left,
  Result,
  right,
  UseCase,
} from '@shared';
import { AddDataToMedicalRecordRequest } from './Request';
import { AddDataToMedicalRecordResponse } from './Response';
import { MedicalRecord } from '../../../../../domain/next/models/aggregates';
import { MedicalRecordRepository } from '../../../../../domain/next/ports/secondary/repositories';
import {
  AnthropometricRecord,
  AppetiteTestRecord,
  BiologicalValueRecord,
  ComplicationDataRecord,
  DataFieldResponse,
  OrientationRecord,
} from '../../../../../domain/next/models/entities';
import { MeasurementValidationACL } from '@/core/medical_record/domain/next';

export class AddDataToMedicalRecordUseCase
  implements
    UseCase<AddDataToMedicalRecordRequest, AddDataToMedicalRecordResponse>
{
  constructor(
    private readonly repository: MedicalRecordRepository,
    private readonly measurementValidation: MeasurementValidationACL,
    private readonly idGenerator: GenerateUniqueId
  ) {}

  async execute(
    request: AddDataToMedicalRecordRequest
  ): Promise<AddDataToMedicalRecordResponse> {
    try {
      // Get the medical record
      const medicalRecord = await this.repository.getByPatientIdOrID(
        request.medicalRecordId
      );

      // Create entities from request data
      const createdEntities = await this.createEntitiesFromRequest(
        request.data
      );

      // Validate all measurements before adding
      const validationResult = await this.measurementValidation.validate(
        medicalRecord.getPatientId(),
        {
          anthropometricData: createdEntities.anthropometricData,
          biologicalData: createdEntities.biologicalData,
          dataFields: createdEntities.dataFieldData,
        }
      );

      if (!validationResult.isSuccess) {
        return left(validationResult.err);
      }

      // Add validated entities to medical record
      this.addEntitiesToMedicalRecord(medicalRecord, createdEntities);

      // Save the updated medical record
      await this.repository.save(medicalRecord);

      return right(Result.ok(void 0));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }

  private async createEntitiesFromRequest(
    data: AddDataToMedicalRecordRequest['data']
  ) {
    const entities = {
      anthropometricData: [] as AnthropometricRecord[],
      biologicalData: [] as BiologicalValueRecord[],
      complicationData: [] as ComplicationDataRecord[],
      dataFieldData: [] as DataFieldResponse[],
      appetiteTests: [],
      orientationRecords: [],
    };

    // Create anthropometric data
    if (data.anthropometricData) {
      for (const item of data.anthropometricData) {
        const result = AnthropometricRecord.create(
          {
            code: item.code,
            value: item.value,
            unit: item.unit,
            context: item.context!,
          },
          this.idGenerator.generate().toValue()
        );
        if (result.isFailure) {
          throw new Error(
            `Failed to create anthropometric data: ${result.err}`
          );
        }
        entities.anthropometricData.push(result.val);
      }
    }

    // Create biological data
    if (data.biologicalData) {
      for (const item of data.biologicalData) {
        const result = BiologicalValueRecord.create(
          {
            code: item.code,
            value: item.value,
            unit: item.unit,
          },
          this.idGenerator.generate().toValue()
        );
        if (result.isFailure) {
          throw new Error(`Failed to create biological data: ${result.err}`);
        }
        entities.biologicalData.push(result.val);
      }
    }

    // Create complication data
    if (data.complicationData) {
      for (const item of data.complicationData) {
        const result = ComplicationDataRecord.create(
          {
            code: item.code,
            isPresent: item.isPresent,
          },
          this.idGenerator.generate().toValue()
        );
        if (result.isFailure) {
          throw new Error(`Failed to create complication data: ${result.err}`);
        }
        entities.complicationData.push(result.val);
      }
    }

    // Create data field responses
    if (data.dataFieldResponses) {
      for (const item of data.dataFieldResponses) {
        const result = DataFieldResponse.create(
          {
            code: item.code,
            data: item.data,
            context: item.context,
          },
          this.idGenerator.generate().toValue()
        );
        if (result.isFailure) {
          throw new Error(
            `Failed to create data field response: ${result.err}`
          );
        }
        entities.dataFieldData.push(result.val);
      }
    }

    return entities;
  }

  private addEntitiesToMedicalRecord(
    medicalRecord: MedicalRecord,
    entities: {
      anthropometricData: AnthropometricRecord[];
      biologicalData: BiologicalValueRecord[];
      complicationData: ComplicationDataRecord[];
      dataFieldData: DataFieldResponse[];
      appetiteTests: AppetiteTestRecord[];
      orientationRecords: OrientationRecord[];
    }
  ): void {
    // Add all entities to the medical record
    entities.anthropometricData.forEach(entity =>
      medicalRecord.addAnthropometricData(entity)
    );
    entities.biologicalData.forEach(entity =>
      medicalRecord.addBiologicalValue(entity)
    );
    entities.complicationData.forEach(entity =>
      medicalRecord.addComplicationData(entity)
    );
    entities.dataFieldData.forEach(entity =>
      medicalRecord.addDataField(entity)
    );
    entities.appetiteTests.map(entity =>
      medicalRecord.addAppetiteTestRecord(entity)
    );
    entities.orientationRecords.map(entity =>
      medicalRecord.addOrientationRecord(entity)
    );
  }
}
