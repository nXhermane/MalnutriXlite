import { AnthroSystemCodes } from '@/core/constants';
import { DataFieldResponseDto } from './../../../../../dtos';
import { Sex } from '@/core/shared';

export type MakeClinicalEvaluationRequest = {
  data: DataFieldResponseDto[];
  context: {
    [AnthroSystemCodes.AGE_IN_DAY]: number;
    [AnthroSystemCodes.AGE_IN_MONTH]: number;
    sex: Sex;
  };
};
