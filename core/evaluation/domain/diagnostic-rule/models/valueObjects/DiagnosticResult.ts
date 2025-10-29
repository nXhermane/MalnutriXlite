import { DIAGNOSTIC_CODES } from "@/core/constants";
import { EmptyStringError, formatError, Guard, handleError, Result, SystemCode, ValueObject } from "@/core/shared";

export interface IDiagnosticResult {
    name: string;
    usedCriterionDesc: string
    code: SystemCode<DIAGNOSTIC_CODES>;
}

export interface CreateIDiagnosticResult {
    name: string;
    usedCriterionDesc: string
    code: DIAGNOSTIC_CODES;
}

export class DiagnosticResult extends ValueObject<IDiagnosticResult> {
    getUsedCriterionDesc(): string {
        return this.props.usedCriterionDesc;
    }
    getName(): string {
        return this.props.name;
    }
    getCode(): DIAGNOSTIC_CODES {
        return this.props.code.unpack();
    }
    protected validate(props: Readonly<IDiagnosticResult>): void {
        if (Guard.isEmpty(props.name).succeeded) {
            throw new EmptyStringError("The name of diagnostic result can't be empty.");
        }
        if (Guard.isEmpty(props.usedCriterionDesc).succeeded) {
            throw new EmptyStringError("The used criterion description of diagnostic result can't be empty.")
        }
    }
    static create(createProps: CreateIDiagnosticResult): Result<DiagnosticResult> {
        try {
            const codeRes = SystemCode.create(createProps.code);
            if (codeRes.isFailure) {
                return Result.fail(formatError(codeRes, DiagnosticResult.name))
            }
            return Result.ok(new DiagnosticResult({
                code: codeRes.val,
                name: createProps.name,
                usedCriterionDesc: createProps.usedCriterionDesc
            }))
        } catch (error) {
            return handleError(error);
        }
    }
}