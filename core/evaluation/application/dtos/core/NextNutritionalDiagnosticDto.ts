import { AggregateID } from '@shared';
import { NextNutritionalAssessmentResultDto } from './NextNutritionalAssessmentResultDto';
import { NextDiagnosticModificationDto } from './NextDiagnosticModificationDto';
import { NoteDto } from './NoteDto';

export interface NextNutritionalDiagnosticDto {
  id: AggregateID;
  patientId: AggregateID;
  result?: NextNutritionalAssessmentResultDto;
  date: string;
  notes: NoteDto[];
  atInit: boolean;
  modificationHistories: NextDiagnosticModificationDto[];
  createdAt: string;
  updatedAt: string;
}
