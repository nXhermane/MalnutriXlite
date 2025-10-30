import { DIAGNOSTIC_CODES } from '@/core/constants';
import { ICondition } from '@shared';

export interface DiagnosticRule {
  name: string;
  code: string;
  conditions: ICondition[];
}


export interface Criterion {
  condition: ICondition;
  description: string;
  variablesExplanation: Record<string, string>;
  priority: number;
}

export interface NextDiagnosticRule {
  code: DIAGNOSTIC_CODES;
  name: string;
  priority: number;
  criterions: Criterion[];
}