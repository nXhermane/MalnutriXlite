import { DIAGNOSTIC_CODES } from "@/core/constants";
import { AggregateID, ArgumentNotProvidedException, Criterion, EmptyStringError, Entity, EntityPropsBaseType, formatError, Guard, handleError, Result, SystemCode } from "@/core/shared";
import { CreateRuleCriterion, IRuleCriterion, RuleCriterion } from "../valueObjects";

export interface IDiagnosticRule extends EntityPropsBaseType {
    code: SystemCode<DIAGNOSTIC_CODES>;
    name: string;
    priority: number;
    criterions: RuleCriterion[]
}

export interface CreateDiagnosticRuleProps {
    code: DIAGNOSTIC_CODES;
    name: string;
    priority: number;
    criterions: CreateRuleCriterion[]
}

export class DiagnosticRule extends Entity<IDiagnosticRule> {
    getPriority(): number {
        return this.props.priority;
    }
    getCriterions(): IRuleCriterion[] {
        return this.props.criterions.map(criterion => criterion.unpack());
    }
    getName(): string {
        return this.props.name;
    }
    getCode(): DIAGNOSTIC_CODES {
        return this.props.code.unpack()
    }
    public validate(): void {
        this._isValid = false;
        if (Guard.isEmpty(this.props.name).succeeded) {
            throw new EmptyStringError("The name of diagnostic rule can't be empty.")
        }
        if (Guard.isEmpty(this.props.criterions).succeeded) {
            throw new ArgumentNotProvidedException("The criterions of diagnostic rule can't be empty.")
        }
        this._isValid = true;
    }
    static create(createProps: CreateDiagnosticRuleProps, id: AggregateID): Result<DiagnosticRule> {
        try {
            const codeRes = SystemCode.create(createProps.code);
            const criterionsRes = createProps.criterions.map(criterion => {
                return RuleCriterion.create(criterion);
            })
            const combinedRes = Result.combine([codeRes, ...criterionsRes])
            if (combinedRes.isFailure) {
                return Result.fail(formatError(combinedRes, DiagnosticRule.name))
            }
            return Result.ok(new DiagnosticRule({
                id, props: {
                    code: codeRes.val,
                    name: createProps.name,
                    priority: createProps.priority,
                    criterions: criterionsRes.map(criterion => criterion.val)
                }
            }))
        } catch (error) {
            return handleError(error)
        }
    }


}