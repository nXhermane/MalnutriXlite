import { AggregateID, Result } from '@shared';
import {
  AnthropometricRecord,
  BiologicalValueRecord,
  DataFieldResponse,
} from '../../../models';

export interface MeasurementData {
  anthropometricData: AnthropometricRecord[];
  biologicalData: BiologicalValueRecord[];
  dataFields: DataFieldResponse[];
}
export interface MeasurementValidationACL {
  validate(
    patientId: AggregateID,
    measurements: MeasurementData
  ): Promise<Result<boolean>>;
}
