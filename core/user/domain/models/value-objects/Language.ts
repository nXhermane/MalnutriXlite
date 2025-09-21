import { ValueObject, Result, handleError } from "@shared";
import { USER_SUPPORTED_LANGUAGES, USER_DEFAULT_LANGUAGE } from "../constants";

export type LanguageType = typeof USER_SUPPORTED_LANGUAGES[number];

export class Language extends ValueObject<string> {
  constructor(value: string) {
    super({ _value: value });
  }

  protected validate(props: { _value: string }): void {
    if (!props._value || props._value.trim().length === 0) {
      throw new Error("La langue ne peut pas être vide");
    }

    if (!USER_SUPPORTED_LANGUAGES.includes(props._value as LanguageType)) {
      throw new Error(`Langue non supportée: ${props._value}. Langues supportées: ${USER_SUPPORTED_LANGUAGES.join(', ')}`);
    }
  }

  public static create(value: string): Result<Language> {
    try {
      const language = new Language(value);
      return Result.ok(language);
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  public static createDefault(): Language {
    return new Language(USER_DEFAULT_LANGUAGE);
  }

  public static createFromType(type: LanguageType): Language {
    return new Language(type);
  }

  public toString(): string {
    return this.props._value;
  }

  public getCode(): LanguageType {
    return this.props._value as LanguageType;
  }
}
