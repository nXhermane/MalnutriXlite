import { DIAGNOSTIC_CODES } from "@/core/constants";
import { CreateRuleCriterion } from "@/core/evaluation/domain/diagnostic_rule";
import { AggregateID } from "@/core/shared";

export interface DiagnosticRulePersistenceDto {
    id: AggregateID;
    name: string;
    code: DIAGNOSTIC_CODES;
    priority: number;
    criterions: CreateRuleCriterion[];
    createdAt: string;
    updatedAt: string;
}