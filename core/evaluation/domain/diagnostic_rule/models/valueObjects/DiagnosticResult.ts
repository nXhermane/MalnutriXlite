import { DIAGNOSTIC_CODES } from '@/core/constants';
import {
  EmptyStringError,
  formatError,
  Guard,
  handleError,
  NegativeValueError,
  Result,
  SystemCode,
  ValueObject,
} from '@/core/shared';

export interface IDiagnosticResult {
  name: string;
  code: SystemCode<DIAGNOSTIC_CODES>;
  usedCriterionDesc: string;
  priority: number;
}

export interface CreateIDiagnosticResult {
  name: string;
  usedCriterionDesc: string;
  code: DIAGNOSTIC_CODES;
  priority: number;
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
  getPriority(): number {
    return this.props.priority;
  }
  protected validate(props: Readonly<IDiagnosticResult>): void {
    if (Guard.isEmpty(props.name).succeeded) {
      throw new EmptyStringError(
        "The name of diagnostic result can't be empty."
      );
    }
    if (Guard.isEmpty(props.usedCriterionDesc).succeeded) {
      throw new EmptyStringError(
        "The used criterion description of diagnostic result can't be empty."
      );
    }
    if (Guard.isNegative(props.priority).succeeded) {
      throw new NegativeValueError("The priority can't be negative value.")
    }
  }
  static create(
    createProps: CreateIDiagnosticResult
  ): Result<DiagnosticResult> {
    try {
      const codeRes = SystemCode.create(createProps.code);
      if (codeRes.isFailure) {
        return Result.fail(formatError(codeRes, DiagnosticResult.name));
      }
      return Result.ok(
        new DiagnosticResult({
          code: codeRes.val,
          name: createProps.name,
          usedCriterionDesc: createProps.usedCriterionDesc,
          priority: createProps.priority
        })
      );
    } catch (error) {
      return handleError(error);
    }
  }
}
