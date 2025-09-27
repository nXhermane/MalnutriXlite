import {
  BiologicalTestResultDto,
  DataFieldResponseDto,
} from "../../../../dtos";
import {
  AnthroSystemCodes,
  CreateAnthropometricData,
} from "../../../../../domain";
import { Sex } from "@shared";

export type MakeNextIndependentDiagnosticRequest = {
  anthropometric: CreateAnthropometricData;
  context: {
    [AnthroSystemCodes.SEX]: Sex;
    [AnthroSystemCodes.AGE_IN_DAY]: number;
    [AnthroSystemCodes.AGE_IN_MONTH]: number;
  };
  clinical: DataFieldResponseDto[];
  biological: BiologicalTestResultDto[];
};
