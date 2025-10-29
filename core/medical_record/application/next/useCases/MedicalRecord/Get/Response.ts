import { Either, ExceptionBase, Result } from '@shared';
import { MedicalRecordDto } from '../../../dtos/MedicalRecordDto';

export type GetMedicalRecordResponse = Either<
  ExceptionBase | unknown,
  Result<MedicalRecordDto>
>;
