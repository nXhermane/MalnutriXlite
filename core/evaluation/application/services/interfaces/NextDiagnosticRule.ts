import { AggregateID, AppServiceResponse, Message } from "@/core/shared";
import { CreateDiagnosticRuleRequest, GetDiagnosticRuleRequest } from "../../useCases/diagnostic_rule";
import { DiagnosticRuleDto } from "../../dtos/diagnostic_rule";

export interface INextDiagnosticRuleAppService {
    get(req: GetDiagnosticRuleRequest): Promise<AppServiceResponse<DiagnosticRuleDto[]> | Message>;
    create(req: CreateDiagnosticRuleRequest): Promise<AppServiceResponse<{ id: AggregateID }> | Message>;
}