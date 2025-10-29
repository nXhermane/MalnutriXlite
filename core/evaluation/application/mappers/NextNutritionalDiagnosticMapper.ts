import { ApplicationMapper } from '@shared';
import {
  NextNutritionalAssessmentResult,
  NextNutritionalDiagnostic,
} from '../../domain';
import { NextNutritionalDiagnosticDto } from '../dtos';
import { NextNutritionalAssessmentResultDto } from '../dtos/core/NextNutritionalAssessmentResultDto';
import { NextDiagnosticModificationDto } from '../dtos/core/NextDiagnosticModificationDto';
import { NoteDto } from '../dtos/core/NoteDto';
import { NextDiagnosticModification } from '../../domain/core/models/valueObjects';
import { Note } from '../../domain/core/models/valueObjects/Note';
import { NextNextNutritionalAssessmentResultMapper } from './NextNextNutritionalAssessmentResultMapper';

export class NextNutritionalDiagnosticMapper
  implements
    ApplicationMapper<NextNutritionalDiagnostic, NextNutritionalDiagnosticDto>
{
  constructor(
    private readonly nutritionalAssessmentMapper: NextNextNutritionalAssessmentResultMapper
  ) {}

  toResponse(entity: NextNutritionalDiagnostic): NextNutritionalDiagnosticDto {
    return {
      id: entity.id,
      patientId: entity.getPatientId(),
      result: entity.getDiagnosticResult()
        ? this.nutritionalAssessmentMapper.toResponse(
            entity.getDiagnosticResult() as NextNutritionalAssessmentResult
          )
        : undefined,
      date: entity.getProps().date.unpack(),
      notes: entity.getNotes().map(this.mapNote),
      atInit: entity.getProps().atInit,
      modificationHistories: entity
        .getModificationHistories()
        .map(this.mapNextDiagnosticModification.bind(this)),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  private mapNote(note: Note): NoteDto {
    return {
      id: note.getId(),
      content: note.getContent(),
      createdAt: note.getCreatedAt().unpack(),
      updatedAt: note.getUpdatedAt().unpack(),
    };
  }

  private mapNextDiagnosticModification(
    diagnosticModification: NextDiagnosticModification
  ): NextDiagnosticModificationDto {
    const { date, nextResult, prevResult, reason } =
      diagnosticModification.unpack();
    return {
      date: date.unpack(),
      nextResult: this.nutritionalAssessmentMapper.toResponse(nextResult),
      prevResult: this.nutritionalAssessmentMapper.toResponse(prevResult),
      reason,
    };
  }
}
