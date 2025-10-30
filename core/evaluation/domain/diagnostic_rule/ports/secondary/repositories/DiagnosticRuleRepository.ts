import { Repository, SystemCode } from '@/core/shared';
import { DiagnosticRule } from '../../../models';
import { DIAGNOSTIC_CODES } from '@/core/constants';

export interface DiagnosticRuleRepository extends Repository<DiagnosticRule> {
    getAll(): Promise<DiagnosticRule[]>;
    getByCode(code: SystemCode<DIAGNOSTIC_CODES>): Promise<DiagnosticRule>;
}
