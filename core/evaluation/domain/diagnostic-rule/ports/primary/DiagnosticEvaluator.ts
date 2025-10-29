import { Result } from '@/core/shared';
import { DiagnosticResult, DiagnosticRule } from '../../models';

export type DiagnosticContextVariables = Record<string, number | string>;
export interface IDiagnosticEvaluator {
  evaluate(
    rules: DiagnosticRule[],
    context: DiagnosticContextVariables
  ): Promise<Result<DiagnosticResult[]>>;
}
