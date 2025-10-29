import { AggregateID, Repository } from '@shared';
import { NextNutritionalDiagnostic } from '../../../models';

export interface NextNutritionalDiagnosticRepository
  extends Repository<NextNutritionalDiagnostic> {
  getByIdOrPatientId(
    patientIdOrId: AggregateID
  ): Promise<NextNutritionalDiagnostic>;
  remove(diagnostic: NextNutritionalDiagnostic): Promise<void>;
}
