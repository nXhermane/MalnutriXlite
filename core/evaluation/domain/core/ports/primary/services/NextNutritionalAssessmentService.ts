import { Result } from '@shared';
import { NextNutritionalAssessmentResult } from '../../../models';
import { EvaluationContext } from '../../../../common';
import { AnthropometricData } from '../../../../anthropometry';
import { ClinicalData } from '../../../../next/clinical/models/valueObjects';
import { BiologicalTestResult } from '../../../../biological';

export interface INextNutritionalAssessmentService {
  evaluateNutritionalStatus(
    context: EvaluationContext,
    anthropometric: AnthropometricData,
    clinical: ClinicalData[],
    biological: BiologicalTestResult[]
  ): Promise<Result<NextNutritionalAssessmentResult>>;
}
