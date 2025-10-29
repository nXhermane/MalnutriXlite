import { ApplicationMapper } from '@shared';
import {
  BiologicalAnalysisInterpretation,
  GlobalDiagnostic,
  GrowthIndicatorValue,
  NextNutritionalAssessmentResult,
} from '../../domain';
import {
  BiologicalAnalysisInterpretationDto,
  ClinicalNutritionalAnalysisResultDto,
  GlobalDiagnosticDto,
  GrowthIndicatorValueDto,
} from '../dtos';
import { ClinicalNutritionalAnalysisResult } from '../../domain/next/clinical/models/valueObjects/ClinicalNutritionalAnalysisResult';
import { NextNutritionalAssessmentResultDto } from '../dtos/core/NextNutritionalAssessmentResultDto';

export class NextNextNutritionalAssessmentResultMapper
  implements
    ApplicationMapper<
      NextNutritionalAssessmentResult,
      NextNutritionalAssessmentResultDto
    >
{
  toResponse(
    entity: NextNutritionalAssessmentResult
  ): NextNutritionalAssessmentResultDto {
    return {
      id: entity.id,
      growthIndicatorValues: entity
        .getGrowthIndicatorValues()
        .map(this.mapGrowthIndicatorValue),
      biologicalInterpretation: entity
        .getBiologicalInterpretation()
        .map(this.mapBiologicalResult),
      clinicalAnalysis: entity
        .getClinicalAnalysis()
        .map(this.mapClinicalAnalysisResult),
      globalDiagnostics: entity
        .getGlobalDiagnostics()
        .map(this.mapGlobalDiagnostic),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
  private mapGrowthIndicatorValue(
    growthIndicatorValue: GrowthIndicatorValue
  ): GrowthIndicatorValueDto {
    const { code, unit, ...otherProps } = growthIndicatorValue.unpack();
    return {
      code: code.unpack(),
      unit: unit.unpack(),
      ...otherProps,
    };
  }
  private mapClinicalAnalysisResult(
    clinicalAnalysis: ClinicalNutritionalAnalysisResult
  ): ClinicalNutritionalAnalysisResultDto {
    const { signCode, recommendedTests, suspectedNutrients } =
      clinicalAnalysis.unpack();
    return {
      clinicalSign: signCode.unpack(),
      recommendedTests: recommendedTests.map(test => test.unpack()),
      suspectedNutrients: suspectedNutrients.map(nutrient => {
        const { effect, nutrient: code } = nutrient.unpack();
        return { nutrient: code.unpack(), effect };
      }),
    };
  }
  private mapBiologicalResult(
    biologicalInterpretation: BiologicalAnalysisInterpretation
  ): BiologicalAnalysisInterpretationDto {
    const { code, interpretation, status } = biologicalInterpretation.unpack();
    return {
      code: code.unpack(),
      interpretation,
      status,
    };
  }
  private mapGlobalDiagnostic(
    globalDiagnostic: GlobalDiagnostic
  ): GlobalDiagnosticDto {
    const { code, criteriaUsed } = globalDiagnostic.unpack();
    return { code: code.unpack(), criteriaUsed };
  }
}
