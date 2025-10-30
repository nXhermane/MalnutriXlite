import { DiagnosticRule } from "@/core/evaluation/domain/diagnostic_rule";
import { ApplicationMapper } from "@/core/shared";
import { DiagnosticRuleDto } from "../../dtos/diagnostic_rule";

export class DiagnosticRuleMapper implements ApplicationMapper<DiagnosticRule, DiagnosticRuleDto> {
    toResponse(entity: DiagnosticRule): DiagnosticRuleDto {
        return {
            id: entity.id,
            name: entity.getName(),
            code: entity.getCode(),
            priority: entity.getPriority(),
            criterions: entity.getCriterions().map((criterion) => ({
                condition: criterion.condition.unpack(),
                description: criterion.description,
                priority: criterion.priority,
                variablesExplanation: criterion.variablesExplanation
            })),
            createdAt: entity.createdAt,
            updatedAt: entity.updatedAt
        }
    }
}