import {
  ValueObject,
  Result,
  handleError,
  ArgumentNotProvidedException,
  ArgumentInvalidException,
} from '@shared';
import { USER_SUPPORTED_THEMES, USER_DEFAULT_THEME } from '../constants';

export type ThemeType = (typeof USER_SUPPORTED_THEMES)[number];

export class ThemePreference extends ValueObject<string> {
  constructor(value: string) {
    super({ _value: value });
  }

  protected validate(props: { _value: string }): void {
    if (!props._value || props._value.trim().length === 0) {
      throw new ArgumentNotProvidedException(
        'La préférence de thème ne peut pas être vide'
      );
    }

    if (!USER_SUPPORTED_THEMES.includes(props._value as ThemeType)) {
      throw new ArgumentInvalidException(
        `Thème non supporté: ${props._value}. Thèmes supportés: ${USER_SUPPORTED_THEMES.join(', ')}`
      );
    }
  }

  public static create(value: string): Result<ThemePreference> {
    try {
      const theme = new ThemePreference(value);
      return Result.ok(theme);
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  public static createDefault(): Result<ThemePreference> {
    try {
      const theme = new ThemePreference(USER_DEFAULT_THEME);
      return Result.ok(theme);
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  public static createFromType(type: ThemeType): ThemePreference {
    return new ThemePreference(type);
  }

  public toString(): string {
    return this.props._value;
  }

  public getTheme(): ThemeType {
    return this.props._value as ThemeType;
  }

  public isSystemTheme(): boolean {
    return this.props._value === 'system';
  }

  public isDarkTheme(): boolean {
    return this.props._value === 'dark';
  }

  public isLightTheme(): boolean {
    return this.props._value === 'light';
  }
}
