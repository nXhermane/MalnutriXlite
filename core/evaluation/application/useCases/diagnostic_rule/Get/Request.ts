import { DIAGNOSTIC_CODES } from "@/core/constants"
import { AggregateID } from "@/core/shared";

export type GetDiagnosticRuleRequest = {
    code?: DIAGNOSTIC_CODES;
    id?: AggregateID;
}