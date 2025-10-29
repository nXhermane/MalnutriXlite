import { Condition, EmptyStringError, formatError, Guard, handleError, ICondition, Result, ValueObject } from "@/core/shared";

export interface IRuleCriterion {
    description: string;
    condition: Condition;
    variablesExplanation: Record<string, string>;
    priority: number;
}

export interface CreateRuleCriterion {
    description: string;
    condition: ICondition;
    variablesExplanation: Record<string, string>;
    priority: number;
}
export class RuleCriterion extends ValueObject<IRuleCriterion> {

    protected validate(props: Readonly<IRuleCriterion>): void {
        if (Guard.isEmpty(props.description).succeeded) {
            throw new EmptyStringError("The description of criterion can't be empty.")
        }
    }
    getCondition(): ICondition {
        return this.props.condition.unpack();
    }
    getDescription(): string {
        return this.props.description;
    }
    getVariablesExplanation(): Record<string, string> {
        return this.props.variablesExplanation;
    }
    getPriority(): number {
        return this.props.priority;
    }
    static create(createProps: CreateRuleCriterion): Result<RuleCriterion> {
        try {
            const conditionRes = Condition.create(createProps.condition);
            if (conditionRes.isFailure) {
                return Result.fail(formatError(conditionRes, RuleCriterion.name))
            }
            return Result.ok(new RuleCriterion({
                description: createProps.description,
                variablesExplanation: createProps.variablesExplanation,
                condition: conditionRes.val,
                priority: createProps.priority
            }))
        } catch (error) {
            return handleError(error);
        }
    }
}