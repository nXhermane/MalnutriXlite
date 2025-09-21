import { ValueObject, Result, handleError } from "@shared";
import { USER_SPECIALTIES } from "../constants";

export type SpecialtyType = typeof USER_SPECIALTIES[number];

export class Specialty extends ValueObject<string> {
  constructor(value: string) {
    super({ _value: value });
  }

  protected validate(props: { _value: string }): void {
    if (!props._value || props._value.trim().length === 0) {
      throw new Error("La spécialité ne peut pas être vide");
    }

    const trimmedValue = props._value.trim();

    // Pour les spécialités personnalisées, vérifier la longueur
    if (trimmedValue.length > 50) {
      throw new Error("La spécialité ne peut pas dépasser 50 caractères");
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
