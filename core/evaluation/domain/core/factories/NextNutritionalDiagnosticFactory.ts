import {
  AggregateID,
  DomainDateTime,
  EntityPropsBaseType,
  Factory,
  formatError,
  GenerateUniqueId,
  handleError,
  Result,
} from '@shared';
import { NextNutritionalDiagnostic } from '../models';
import { CORE_SERVICE_ERRORS, handleDiagnosticCoreError } from '../errors';

export interface CreateNextNutritionalDiagnosticProps
  extends EntityPropsBaseType {
  patientId: AggregateID;
}

export class NextNutritionalDiagnosticFactory
  implements
    Factory<CreateNextNutritionalDiagnosticProps, NextNutritionalDiagnostic>
{
  constructor(private readonly idGenerator: GenerateUniqueId) {}

  async create(
    props: CreateNextNutritionalDiagnosticProps
  ): Promise<Result<NextNutritionalDiagnostic>> {
    try {
      const domainDateTime = DomainDateTime.create();
      if (domainDateTime.isFailure)
        return handleDiagnosticCoreError(
          CORE_SERVICE_ERRORS.NUTRITIONAL_DIAGNOSTIC_FACTORY.CREATION_FAILED
            .path,
          formatError(domainDateTime, NextNutritionalDiagnosticFactory.name)
        );

      const nextNutritionalDiagnosticId = this.idGenerator
        .generate()
        .toString();
      const nextNutritionalDiagnostic = new NextNutritionalDiagnostic({
        id: nextNutritionalDiagnosticId,
        props: {
          patientId: props.patientId,
          date: domainDateTime.val,
          notes: [],
          atInit: true,
          modificationHistories: [],
        },
      });
      return Result.ok(nextNutritionalDiagnostic);
    } catch (e: unknown) {
      return handleError(e);
    }
  }
}
