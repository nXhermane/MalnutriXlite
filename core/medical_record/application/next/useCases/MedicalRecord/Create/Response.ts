import { Either, ExceptionBase, Result } from '@shared';
import { MedicalRecordDto } from '../../../dtos/MedicalRecordDto';

export type CreateMedicalRecordResponse = Either<
  ExceptionBase | unknown,
  Result<MedicalRecordDto>
>;
