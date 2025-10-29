import { NextNutritionalAssessmentResultDto } from './NextNutritionalAssessmentResultDto';

export interface NextDiagnosticModificationDto {
  prevResult: NextNutritionalAssessmentResultDto;
  nextResult: NextNutritionalAssessmentResultDto;
  date: string;
  reason: string;
}
