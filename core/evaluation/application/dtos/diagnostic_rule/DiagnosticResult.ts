import { DIAGNOSTIC_CODES } from "@/core/constants";

export interface DiagnosticResultDto {
    code: DIAGNOSTIC_CODES;
    name: string;
    usedCriterionDesc: string;
    priority: number;
}