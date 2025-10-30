import { GenerateUniqueId, handleError, left, Result, right, UseCase } from "@/core/shared";
import { CreateDiagnosticRuleRequest } from "./Request";
import { CreateDiagnosticRuleResponse } from "./Response";
import { CreateDiagnosticRuleProps, DiagnosticRule, DiagnosticRuleRepository } from "@/core/evaluation/domain/diagnostic_rule";

export class CreateDiagnosticRuleUseCase implements UseCase<CreateDiagnosticRuleRequest, CreateDiagnosticRuleResponse> {
    constructor(private readonly idGenerator: GenerateUniqueId, private readonly repo: DiagnosticRuleRepository) { }
    async execute(request: CreateDiagnosticRuleProps): Promise<CreateDiagnosticRuleResponse> {
        try {
            const newId = this.idGenerator.generate().toValue();
            const diagnosticRuleRes = DiagnosticRule.create(request, newId);
            if (diagnosticRuleRes.isFailure) {
                return left(diagnosticRuleRes);
            }
            await this.repo.save(diagnosticRuleRes.val);
            return right(Result.ok({ id: newId }))
        } catch (e) {
            return left(handleError(e));
        }
    }

}