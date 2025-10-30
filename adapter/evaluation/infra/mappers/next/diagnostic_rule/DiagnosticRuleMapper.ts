import { DiagnosticRule } from "@/core/evaluation/domain/diagnostic_rule";
import { formatError, InfraMapToDomainError, InfrastructureMapper } from "@/core/shared";
import { NextDiagnosticRuleDtos } from "../../../dtos";

export class DiagnosticRuleInfraMapper implements InfrastructureMapper<DiagnosticRule, NextDiagnosticRuleDtos.DiagnosticRulePersistenceDto> {
    toPersistence(entity: DiagnosticRule): NextDiagnosticRuleDtos.DiagnosticRulePersistenceDto {
        return {
            id: entity.id,
            name: entity.getName(),
            code: entity.getCode(),
            priority: entity.getPriority(),
            criterions: entity.getProps().criterions.map(criterion => ({
                condition: criterion.getCondition(),
                description: criterion.getDescription(),
                priority: criterion.getPriority(),
                variablesExplanation: criterion.getVariablesExplanation()
            })),
            createdAt: entity.createdAt,
            updatedAt: entity.updatedAt
        }
    }
    toDomain(record: NextDiagnosticRuleDtos.DiagnosticRulePersistenceDto): DiagnosticRule {
        const diagnosticRuleRes = DiagnosticRule.create(record, record.id)
        if (diagnosticRuleRes.isFailure) {
            throw new InfraMapToDomainError(formatError(diagnosticRuleRes, DiagnosticRuleInfraMapper.name));
        }
        const { createdAt, updatedAt, id, ...otherProps } = diagnosticRuleRes.val.getProps();
        return new DiagnosticRule({
            id,
            createdAt: record.createdAt,
            props: otherProps
        })
    }

}