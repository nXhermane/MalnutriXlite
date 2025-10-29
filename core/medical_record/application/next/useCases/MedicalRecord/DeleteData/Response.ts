import { Either, ExceptionBase, Result } from '@shared';

export type DeleteDataFromNextMedicalRecordResponse = Either<
  ExceptionBase | unknown,
  Result<void>
>;
