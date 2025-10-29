import {
  AggregateID,
  AggregateRoot,
  ArgumentNotProvidedException,
  ArgumentOutOfRangeException,
  DomainDateTime,
  EntityPropsBaseType,
  Guard,
  InvalidResultError,
  Result,
} from '@shared';
import { NextNutritionalAssessmentResult } from '../entities';
import { NextDiagnosticModification } from '../valueObjects';
import { Note } from '../valueObjects/Note';

export interface INextNutritionalDiagnostic extends EntityPropsBaseType {
  patientId: AggregateID;
  result?: NextNutritionalAssessmentResult;
  date: DomainDateTime;
  notes: Note[];
  atInit: boolean;
  modificationHistories: NextDiagnosticModification[];
}

export class NextNutritionalDiagnostic extends AggregateRoot<INextNutritionalDiagnostic> {
  getPatientId(): AggregateID {
    return this.props.patientId;
  }

  getDiagnosticResult(): NextNutritionalAssessmentResult | undefined {
    return this.props.result;
  }

  getNotes(): Note[] {
    return [...this.props.notes];
  }

  getModificationHistories(): NextDiagnosticModification[] {
    return [...this.props.modificationHistories];
  }

  addNotes(...notes: Note[]) {
    notes.forEach(note => {
      const existingIndex = this.props.notes.findIndex(n => n.equals(note));
      if (existingIndex === -1) {
        this.props.notes.push(note);
      } else {
        // Update existing note
        this.props.notes[existingIndex] = note;
      }
    });
    this.validate();
  }

  removeNote(noteId: string): boolean {
    const index = this.props.notes.findIndex(note => note.getId() === noteId);
    if (index !== -1) {
      this.props.notes.splice(index, 1);
      this.validate();
      return true;
    }
    return false;
  }

  updateNote(noteId: string, newContent: string): Result<Note> {
    const note = this.props.notes.find(n => n.getId() === noteId);
    if (!note) {
      return Result.fail('Note not found');
    }

    const updateResult = note.updateContent(newContent);
    if (updateResult.isFailure) {
      return updateResult;
    }

    const updatedNote = updateResult.val;
    const index = this.props.notes.findIndex(n => n.getId() === noteId);
    this.props.notes[index] = updatedNote;
    this.validate();

    return Result.ok(updatedNote);
  }

  saveDiagnostic(
    patientDiagnosticResult: NextNutritionalAssessmentResult
  ): void {
    this.props.result = patientDiagnosticResult;
    this.props.atInit = false;
  }

  correctDiagnostic(diagnosticModification: NextDiagnosticModification) {
    if (!this.props.atInit) {
      this.props.result = diagnosticModification.unpack().nextResult;
      this.props.modificationHistories.push(diagnosticModification);
    }
  }

  private init() {
    this.props.atInit = true;
    this.props.result = undefined;
  }

  public validate(): void {
    this._isValid = false;
    if (Guard.isEmpty(this.props.patientId).succeeded)
      throw new InvalidResultError(
        "The reference to patient can't be empty. Please provide a valid patientId"
      );
    if (!this.props.atInit && Guard.isEmpty(this.props.result).succeeded)
      throw new ArgumentNotProvidedException(
        'The result of diagnostic must be provide when atInit equal to false.'
      );
    if (this.props.atInit && !Guard.isEmpty(this.props.result).succeeded)
      throw new ArgumentOutOfRangeException(
        "The result of diagnostic can't be provide when atInit equal to true."
      );
    this._isValid = true;
  }
}
