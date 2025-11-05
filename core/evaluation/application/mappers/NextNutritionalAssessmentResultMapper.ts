import { ApplicationMapper } from '@shared';
import {
  BiologicalAnalysisInterpretation,
  GrowthIndicatorValue,
  NextNutritionalAssessmentResult,
} from '../../domain';
import {
  BiologicalAnalysisInterpretationDto,
  ClinicalNutritionalAnalysisResultDto,
  GrowthIndicatorValueDto,
} from '../dtos';
import { ClinicalNutritionalAnalysisResult } from '../../domain/next/clinical/models/valueObjects/ClinicalNutritionalAnalysisResult';
import { NextNutritionalAssessmentResultDto } from '../dtos/core/NextNutritionalAssessmentResultDto';
import { DiagnosticResult } from '../../domain/diagnostic_rule';
import { DiagnosticResultDto } from '../dtos/diagnostic_rule';

export class NextNutritionalAssessmentResultMapper
  implements
  ApplicationMapper<
    NextNutritionalAssessmentResult,
    NextNutritionalAssessmentResultDto
  > {
  toResponse(
    entity: NextNutritionalAssessmentResult
  ): NextNutritionalAssessmentResultDto {
    return {
      id: entity.id,
      growthIndicatorValues: entity
        .getGrowthIndicatorValues()
        .map(val => this.mapGrowthIndicatorValue(val)),
      biologicalInterpretation: entity
        .getBiologicalInterpretation()
        .map(val => this.mapBiologicalResult(val)),
      clinicalAnalysis: entity
        .getClinicalAnalysis()
        .map(val => this.mapClinicalAnalysisResult(val)),
      globalDiagnostics: entity
        .getGlobalDiagnostics()
        .map(val => this.mapGlobalDiagnostic(val)),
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
    globalDiagnostic: DiagnosticResult
  ): DiagnosticResultDto {

    return {
      code: globalDiagnostic.getCode(),
      name: globalDiagnostic.getName(),
      usedCriterionDesc: globalDiagnostic.getUsedCriterionDesc(),
      priority: globalDiagnostic.getPriority()
    }
  }
}
