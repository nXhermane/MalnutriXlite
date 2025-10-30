import { Repository } from '@/core/shared';
import { DiagnosticRule } from '../../../models';

export interface DiagnosticRuleRepository extends Repository<DiagnosticRule> {
    getAll(): Promise<DiagnosticRule[]>;
}
