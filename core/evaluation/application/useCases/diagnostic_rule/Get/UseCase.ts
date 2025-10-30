import { ApplicationMapper, handleError, left, Result, right, SystemCode, UseCase } from "@/core/shared";
import { GetDiagnosticRuleRequest } from "./Request";
import { GetDiagnosticRuleResponse } from "./Response";
import { DiagnosticRule, DiagnosticRuleRepository } from "@/core/evaluation/domain/diagnostic_rule";
import { DiagnosticRuleDto } from "../../../dtos/diagnostic_rule";

export class GetDiagnosticRuleUseCase implements UseCase<GetDiagnosticRuleRequest, GetDiagnosticRuleResponse> {
    constructor(private readonly repo: DiagnosticRuleRepository, private readonly mapper: ApplicationMapper<DiagnosticRule, DiagnosticRuleDto>) { }
    async execute(request: GetDiagnosticRuleRequest): Promise<GetDiagnosticRuleResponse> {
        try {
            const results: DiagnosticRule[] = [];
            if (request.id && !request.code) {
                results.push(await this.repo.getById(request.id));
            } else if (request.code && !request.id) {
                const codeRes = SystemCode.create(request.code);
                if (codeRes.isFailure) return left(codeRes);
                results.push(await this.repo.getByCode(codeRes.val));
            } else {
                results.push(...await this.repo.getAll());
            }
            return right(Result.ok(results.map((result) => this.mapper.toResponse(result))));
        } catch (e) {
            return left(handleError(e));
        }
    }


}