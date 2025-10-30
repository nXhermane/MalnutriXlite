import { AggregateID } from '@shared';
import { GrowthIndicatorValueDto } from '../anthropometric';
import { BiologicalAnalysisInterpretationDto } from '../biological';
import { ClinicalNutritionalAnalysisResultDto } from '../clinical';
import { DiagnosticResultDto } from '../diagnostic_rule';

export interface NextNutritionalAssessmentResultDto {
  id: AggregateID;
  growthIndicatorValues: GrowthIndicatorValueDto[];
  clinicalAnalysis: ClinicalNutritionalAnalysisResultDto[];
  biologicalInterpretation: BiologicalAnalysisInterpretationDto[];
  globalDiagnostics: DiagnosticResultDto[];
  createdAt: string;
  updatedAt: string;
}
