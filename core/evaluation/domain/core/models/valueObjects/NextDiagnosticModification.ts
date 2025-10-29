import {
  ArgumentInvalidException,
  DomainDateTime,
  EmptyStringError,
  Guard,
  handleError,
  Result,
  ValueObject,
} from '@shared';
import { NextNutritionalAssessmentResult } from '../entities';

export interface INextDiagnosticModification {
  prevResult: NextNutritionalAssessmentResult;
  nextResult: NextNutritionalAssessmentResult;
  date: DomainDateTime;
  reason: string;
}

export class NextDiagnosticModification extends ValueObject<INextDiagnosticModification> {
  protected validate(props: Readonly<INextDiagnosticModification>): void {
    if (
      !props.prevResult.equals(props.nextResult) ||
      JSON.stringify(props.prevResult.getProps()) ==
        JSON.stringify(props.nextResult.getProps())
    ) {
      throw new ArgumentInvalidException(
        "The prev Diagnostic Result can't be the same with the next DiagnosticResult when you want to make a modification."
      );
    }
    if (Guard.isEmpty(props.reason).succeeded)
      throw new EmptyStringError(
        'The reason why you modify a diagnostic must be provide.'
      );
  }
  static create(
    props: INextDiagnosticModification
  ): Result<NextDiagnosticModification> {
    try {
      return Result.ok(new NextDiagnosticModification(props));
    } catch (e: unknown) {
      return handleError(e);
    }
  }
}
