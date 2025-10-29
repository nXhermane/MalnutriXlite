import {
  ArgumentInvalidException,
  DomainDateTime,
  EmptyStringError,
  Guard,
  handleError,
  Result,
  ValueObject,
} from '@shared';

export interface INote {
  id: string;
  content: string;
  createdAt: DomainDateTime;
  updatedAt: DomainDateTime;
}

export class Note extends ValueObject<INote> {
  protected validate(props: Readonly<INote>): void {
    if (Guard.isEmpty(props.id).succeeded)
      throw new ArgumentInvalidException('Note ID cannot be empty');

    if (Guard.isEmpty(props.content).succeeded)
      throw new EmptyStringError('Note content cannot be empty');

    if (!props.createdAt)
      throw new ArgumentInvalidException('Note creation date is required');

    if (!props.updatedAt)
      throw new ArgumentInvalidException('Note update date is required');
  }

  static create(
    props: Omit<INote, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ): Result<Note> {
    try {
      const now = DomainDateTime.now();
      const noteProps: INote = {
        id: props.id || crypto.randomUUID(),
        content: props.content,
        createdAt: now,
        updatedAt: now,
      };
      return Result.ok(new Note(noteProps));
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  static createWithDates(props: INote): Result<Note> {
    try {
      return Result.ok(new Note(props));
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  getId(): string {
    return this.props.id;
  }

  getContent(): string {
    return this.props.content;
  }

  getCreatedAt(): DomainDateTime {
    return this.props.createdAt;
  }

  getUpdatedAt(): DomainDateTime {
    return this.props.updatedAt;
  }

  updateContent(newContent: string): Result<Note> {
    if (Guard.isEmpty(newContent).succeeded) {
      return Result.fail('Note content cannot be empty');
    }

    const updatedProps: INote = {
      ...this.props,
      content: newContent,
      updatedAt: DomainDateTime.now(),
    };

    return Note.createWithDates(updatedProps);
  }

  equals(other: Note): boolean {
    return this.props.id === other.props.id;
  }
}
