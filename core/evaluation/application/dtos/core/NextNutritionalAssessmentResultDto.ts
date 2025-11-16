import { AggregateID } from '@shared';
import { GrowthIndicatorValueDto } from '../anthropometric';
import { BiologicalAnalysisInterpretationDto } from '../biological';
import { DiagnosticResultDto } from '../diagnostic_rule';
import { NextClinicalDtos } from '../next';

export interface NextNutritionalAssessmentResultDto {
  id: AggregateID;
  growthIndicatorValues: GrowthIndicatorValueDto[];
  clinicalAnalysis: NextClinicalDtos.ClinicalNutritionalAnalysisDto[];
  biologicalInterpretation: BiologicalAnalysisInterpretationDto[];
  globalDiagnostics: DiagnosticResultDto[];
  createdAt: string;
  updatedAt: string;
}
