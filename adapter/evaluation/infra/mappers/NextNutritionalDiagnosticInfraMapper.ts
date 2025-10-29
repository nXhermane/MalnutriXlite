import {
  NextNutritionalAssessmentResult,
  NextNutritionalDiagnostic,
  NextDiagnosticModification,
  Note,
} from '@/core/evaluation';
import {
  DomainDateTime,
  formatError,
  InfraMapToDomainError,
  InfrastructureMapper,
} from '@shared';
import {
  NextNutritionalAssessmentResultPersistenceDto,
  NextNutritionalDiagnosticPersistenceDto,
} from '../dtos';

export class NextNutritionalDiagnosticInfraMapper
  implements
    InfrastructureMapper<
      NextNutritionalDiagnostic,
      NextNutritionalDiagnosticPersistenceDto
    >
{
  constructor(
    private readonly nextNutriAssessmentMapper: InfrastructureMapper<
      NextNutritionalAssessmentResult,
      NextNutritionalAssessmentResultPersistenceDto
    >
  ) {}
  toPersistence(
    entity: NextNutritionalDiagnostic
  ): NextNutritionalDiagnosticPersistenceDto {
    const { atInit, createdAt, updatedAt, ...record } = entity.getProps();
    return {
      id: record.id as string,
      atInit,
      createdAt,
      updatedAt,
      date: record.date.unpack(),
      notes: record.notes.map(note => ({
        id: note.getId(),
        content: note.getContent(),
        createdAt: note.getCreatedAt().unpack(),
        updatedAt: note.getUpdatedAt().unpack(),
      })),
      patientId: record.patientId as string,
      result: record.result
        ? this.nextNutriAssessmentMapper.toPersistence(record.result)
        : undefined,
      modificationHistories: record.modificationHistories.map(modifHis => {
        const { date, nextResult, prevResult, reason } = modifHis.unpack();
        return {
          date: date.unpack(),
          nextResult: this.nextNutriAssessmentMapper.toPersistence(nextResult),
          prevResult: this.nextNutriAssessmentMapper.toPersistence(prevResult),
          reason,
        };
      }),
    };
  }
  toDomain(
    record: NextNutritionalDiagnosticPersistenceDto
  ): NextNutritionalDiagnostic {
    try {
      const nextNutritionalDiagnostic = new NextNutritionalDiagnostic({
        id: record.id,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
        props: {
          atInit: record.atInit,
          date: new DomainDateTime(record.date),
          notes: record.notes.map(
            note =>
              Note.createWithDates({
                id: note.id,
                content: note.content,
                createdAt: new DomainDateTime(note.createdAt),
                updatedAt: new DomainDateTime(note.updatedAt),
              }).val
          ),
          result: record.result
            ? this.nextNutriAssessmentMapper.toDomain(record.result)
            : undefined,
          patientId: record.patientId,
          modificationHistories: record.modificationHistories.map(modifHis => {
            return NextDiagnosticModification.create({
              date: new DomainDateTime(modifHis.date),
              nextResult: this.nextNutriAssessmentMapper.toDomain(
                modifHis.nextResult
              ),
              prevResult: this.nextNutriAssessmentMapper.toDomain(
                modifHis.prevResult
              ),
              reason: modifHis.reason,
            }).val;
          }),
        },
      });
      return nextNutritionalDiagnostic;
    } catch (e: unknown) {
      throw new InfraMapToDomainError(
        formatError(e as never, NextNutritionalDiagnosticInfraMapper.name)
      );
    }
  }
}
