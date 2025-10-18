import {
  NextNutritionalAssessmentResult,
} from "@/core/evaluation";
import {
  formatError,
  InfraMapToDomainError,
  InfrastructureMapper,
} from "@shared";
import { NextNutritionalAssessmentResultPersistenceDto } from "../dtos";

export class NextNutritionalAssessmentResultInfraMapper
  implements
    InfrastructureMapper<
      NextNutritionalAssessmentResult,
      NextNutritionalAssessmentResultPersistenceDto
    >
{
  toPersistence(
    entity: NextNutritionalAssessmentResult
  ): NextNutritionalAssessmentResultPersistenceDto {
    return {
      id: entity.id as string,
      biologicalInterpretation: entity
        .getBiologicalInterpretation()
        .map(interpret => {
          const { code, interpretation, status } = interpret.unpack();
          return {
            code: code.unpack(),
            interpretation,
            status,
          };
        }),
      clinicalAnalysis: entity.getClinicalAnalysis().map(clinicalAnalysis => {
        const { signCode, recommendedTests, suspectedNutrients } =
          clinicalAnalysis.unpack();
        return {
          clinicalSign: signCode.unpack(),
          recommendedTests: recommendedTests.map(test => test.unpack()),
          suspectedNutrients: suspectedNutrients.map(nutrient => ({
            nutrient: nutrient.unpack().nutrient.unpack(),
            effect: nutrient.unpack().effect,
          })),
        };
      }),
      globalDiagnostics: entity.getGlobalDiagnostics().map(global => {
        const { code, criteriaUsed } = global.unpack();
        return {
          code: code.unpack(),
          criteriaUsed,
        };
      }),
      growthIndicatorValues: entity
        .getGrowthIndicatorValues()
        .map(indicator => {
          const { code, unit, ...otherProps } = indicator.unpack();
          return {
            code: code.unpack(),
            unit: unit.unpack(),
            ...otherProps,
          };
        }),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
  toDomain(
    record: NextNutritionalAssessmentResultPersistenceDto
  ): NextNutritionalAssessmentResult {
    const nextNutritionAssessmentResultRes = NextNutritionalAssessmentResult.create(
      record as any,
      record.id
    );
    if (nextNutritionAssessmentResultRes.isFailure)
      throw new InfraMapToDomainError(
        formatError(
          nextNutritionAssessmentResultRes,
          NextNutritionalAssessmentResultInfraMapper.name
        )
      );
    const { createdAt, updatedAt, id, ...props } =
      nextNutritionAssessmentResultRes.val.getProps();
    return new NextNutritionalAssessmentResult({
      id,
      props,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}