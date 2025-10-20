import { AnthroSystemCodes } from "@/core/constants";
import { NextClinicalDtos } from "@/core/evaluation/application/dtos";
import { Sex } from "@/core/shared";

export type MakeClinicalInterpretationRequest = {
  data: NextClinicalDtos.ClinicalEvaluationResultDto[];
  context: {
    [AnthroSystemCodes.AGE_IN_DAY]: number,
      [AnthroSystemCodes.AGE_IN_MONTH]: number
    sex: Sex;
  };
};
