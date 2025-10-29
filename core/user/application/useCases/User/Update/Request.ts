import { AggregateID } from '@shared';
import { UpdateUserDto } from '../../../dtos';

export type UpdateUserRequest = {
  id: AggregateID;
  data: UpdateUserDto;
};
