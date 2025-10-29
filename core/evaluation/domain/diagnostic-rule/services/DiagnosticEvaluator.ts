import { Result } from "@/core/shared";
import { DiagnosticRule, DiagnosticResult } from "../models";
import { DiagnosticContextVariables, IDiagnosticEvaluator } from "../ports";

export class DiagnosticEvaluator implements IDiagnosticEvaluator {

    evaluate(rules: DiagnosticRule[], context: DiagnosticContextVariables): Promise<Result<DiagnosticResult[]>> {
      
    }
}