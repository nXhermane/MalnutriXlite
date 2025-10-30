import { AggregateID, AppServiceResponse, Message, UseCase } from "@/core/shared";
import { CreateDiagnosticRuleRequest, CreateDiagnosticRuleResponse, GetDiagnosticRuleRequest, GetDiagnosticRuleResponse } from "../useCases/diagnostic_rule";
import { INextDiagnosticRuleAppService } from "./interfaces";
import { DiagnosticRuleDto } from "../dtos/diagnostic_rule";

export interface NextDiagnosticRuleAppServiceUseCases {
    getUC: UseCase<GetDiagnosticRuleRequest,GetDiagnosticRuleResponse>
    createUC: UseCase<CreateDiagnosticRuleRequest,CreateDiagnosticRuleResponse>
}

export class NextDiagnosticRuleAppService implements INextDiagnosticRuleAppService {
    constructor(private readonly ucs: NextDiagnosticRuleAppServiceUseCases) {}

  async create(
    req: CreateDiagnosticRuleRequest
  ): Promise<AppServiceResponse<{ id: AggregateID }> | Message> {
    const res = await this.ucs.createUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }
  async get(
    req: GetDiagnosticRuleRequest
  ): Promise<AppServiceResponse<DiagnosticRuleDto[]> | Message> {
    const res = await this.ucs.getUC.execute(req);
    if (res.isRight()) return { data: res.value.val };
    else return new Message('error', JSON.stringify((res.value as any)?.err));
  }

}