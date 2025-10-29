import {
  ValueObject,
  Result,
  handleError,
  ArgumentNotProvidedException,
  ArgumentInvalidException,
} from '@shared';
import { USER_SPECIALTIES } from '../constants';

export type SpecialtyType = (typeof USER_SPECIALTIES)[number];

export class Specialty extends ValueObject<string> {
  constructor(value: string) {
    super({ _value: value });
  }

  protected validate(props: { _value: string }): void {
    if (!props._value || props._value.trim().length === 0) {
      throw new ArgumentNotProvidedException(
        'La spécialité ne peut pas être vide'
      );
    }

    const trimmedValue = props._value.trim();

    // Vérifier que la spécialité appartient à la liste prédéfinie
    if (!USER_SPECIALTIES.includes(trimmedValue as SpecialtyType)) {
      throw new ArgumentInvalidException(
        `Spécialité invalide. Valeurs autorisées: ${USER_SPECIALTIES.join(', ')}`
      );
    }
  }

  public static create(value: string): Result<Specialty> {
    try {
      const specialty = new Specialty(value);
      return Result.ok(specialty);
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  public static createFromType(type: SpecialtyType): Specialty {
    return new Specialty(type);
  }

  public isPredefined(): boolean {
    return USER_SPECIALTIES.includes(this.props._value as SpecialtyType);
  }

  public toString(): string {
    return this.props._value;
  }
}
