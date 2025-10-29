import { Result } from '@/core/shared';
import { DataFieldResponse } from '../../models';

export interface IDataFieldValidatationService {
  validate(data: DataFieldResponse[]): Promise<Result<void>>;
}
