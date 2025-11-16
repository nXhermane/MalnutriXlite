import { catchEvaluationError, ConditionResult, evaluateCondition, formatError, handleError, Result } from '@/core/shared';
import { DiagnosticRule, DiagnosticResult, RuleCriterion } from '../models';
import { IDiagnosticEvaluator, NutritionalEvaluationContext } from '../ports';
import { buildEvaluationContext } from '../utils';

export class DiagnosticEvaluator implements IDiagnosticEvaluator {
  evaluate(rules: DiagnosticRule[], context: NutritionalEvaluationContext): Result<DiagnosticResult[]> {
    try {
      const hydratedContext = buildEvaluationContext(context)
      const sortedRuleByPriority = this.sortRulesByPriority(rules);
      const results: DiagnosticResult[] = [];
    
      for (const rule of sortedRuleByPriority) {
        const result = this.evaluateRule(rule, hydratedContext);
        if (result.isFailure) {
          return Result.fail(formatError(result, DiagnosticEvaluator.name))
        }
        if (result.val != null) {
          results.push(result.val);
        }
      }
      return Result.ok(results)
    } catch (e) {
      return handleError(e);
    }
  }
  private sortRulesByPriority(rules: DiagnosticRule[]): DiagnosticRule[] {
    return rules.sort((a, b) => b.getPriority() - a.getPriority());
  }
  private evaluateRule(rule: DiagnosticRule, context: NutritionalEvaluationContext): Result<DiagnosticResult | null> {
    try {
      const sortedCriterionByPriority = this.sortCriterionByPriority(rule.getProps().criterions);
      for (const criterion of sortedCriterionByPriority) {
        const condition = criterion.getCondition();
        const result = catchEvaluationError(() => evaluateCondition(condition.value, context as any));
        if ('result' in result && result.result === ConditionResult.True) {
          return DiagnosticResult.create({
            code: rule.getCode(),
            name: rule.getName(),
            usedCriterionDesc: criterion.getDescription(),
            priority: rule.getPriority()
          })
        } else if ('variables' in result) {
          return Result.fail(`The variable missing error. La variable ${result.variables?.variableName} (${criterion.getVariablesExplanation()[result.variables?.variableName as string]}) n'est pas disponible. [Error]:${result.message}.`);
        } else if ('message' in result && result.message) {
          // BUG: un bug potentiel peut survenir ici 
          // BETA: solution temporaire -> on ne retourne plus l'erreur puisque ce cas genere une erreur lorsque l'edema est eq a true. et que les incateurs relatifs sont désactivés. 
          console.error(result.message,result.variables)
          continue;
         // return Result.fail(result.message)
        }else {
         continue;
        }
      }
      return Result.ok(null);
    } catch (e) {
return handleError(e)
    }
  }
  private sortCriterionByPriority(criterions: RuleCriterion[]) {
    return criterions.sort((a, b) => b.getPriority() - a.getPriority());
  }
}



