import { EntityPersistenceDto } from '../../../../shared';
import { NextNutritionalAssessmentResultPersistenceDto } from './NextNutritionalAssessmentResultDto';

export interface NotePersistenceDto {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface NextDiagnosticModificationPersistenceDto {
  prevResult: NextNutritionalAssessmentResultPersistenceDto;
  nextResult: NextNutritionalAssessmentResultPersistenceDto;
  date: string;
  reason: string;
}

export interface NextNutritionalDiagnosticPersistenceDto
  extends EntityPersistenceDto {
  patientId: string;
  result?: NextNutritionalAssessmentResultPersistenceDto;
  date: string;
  notes: NotePersistenceDto[];
  atInit: boolean;
  modificationHistories: NextDiagnosticModificationPersistenceDto[];
}
