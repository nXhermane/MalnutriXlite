import {
  EntityPropsBaseType,
  Factory,
  GenerateUniqueId,
  handleError,
  Result,
} from '@shared';
import { GrowthIndicatorValue } from '../../anthropometry';
import { BiologicalAnalysisInterpretation } from '../../biological';
import { ClinicalNutritionalAnalysisResult } from '../../next/clinical/models';
import { NextNutritionalAssessmentResult } from '../models';
import { DiagnosticResult } from '../../diagnostic_rule';

export interface CreateNextNutritionalAssessmentResultProps
  extends EntityPropsBaseType {
  globalDiagnostics: DiagnosticResult[];
  growthIndicatorValues: GrowthIndicatorValue[];
  clinicalAnalysis: ClinicalNutritionalAnalysisResult[];
  biologicalInterpretation: BiologicalAnalysisInterpretation[];
}

export class NextNutritionalAssessmentResultFactory
  implements
    Factory<
      CreateNextNutritionalAssessmentResultProps,
      NextNutritionalAssessmentResult
    >
{
  constructor(private readonly idGenerator: GenerateUniqueId) {}
  async create(
    props: CreateNextNutritionalAssessmentResultProps
  ): Promise<Result<NextNutritionalAssessmentResult>> {
    try {
      const {
        globalDiagnostics,
        growthIndicatorValues,
        clinicalAnalysis,
        biologicalInterpretation,
      } = props;
      const uniqueId = this.idGenerator.generate();
      const nextNutritionalAssessmentResult =
        new NextNutritionalAssessmentResult({
          id: uniqueId.toString(),
          props: {
            globalDiagnostics,
            growthIndicatorValues,
            clinicalAnalysis,
            biologicalInterpretation,
          },
        });

      return Result.ok(nextNutritionalAssessmentResult);
    } catch (e: unknown) {
      return handleError(e);
    }
  }
}
