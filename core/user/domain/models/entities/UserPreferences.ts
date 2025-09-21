import {
  AggregateID,
  AggregateRoot,
  Entity,
  EntityPropsBaseType,
  Result,
  formatError,
  handleError,
} from "@shared";
import { Language, ThemePreference } from "../value-objects";
import { USER_DEFAULT_LANGUAGE, USER_DEFAULT_THEME } from "../constants";

export interface IUserPreferences extends EntityPropsBaseType {
  language: Language;
  theme: ThemePreference;
  notificationsEnabled: boolean;
  autoSyncEnabled: boolean;
  offlineModeEnabled: boolean;
  units: {
    weight: "kg" | "lbs";
    height: "cm" | "in";
    temperature: "celsius" | "fahrenheit";
  };
}

export interface CreateUserPreferencesProps {
  language?: string;
  theme?: string;
  notificationsEnabled?: boolean;
  autoSyncEnabled?: boolean;
  offlineModeEnabled?: boolean;
  units?: {
    weight?: "kg" | "lbs";
    height?: "cm" | "in";
    temperature?: "celsius" | "fahrenheit";
  };
}

export class UserPreferences extends Entity<IUserPreferences> {
  getLanguage(): string {
    return this.props.language.toString();
  }

  getTheme(): string {
    return this.props.theme.toString();
  }

  isNotificationsEnabled(): boolean {
    return this.props.notificationsEnabled;
  }

  isAutoSyncEnabled(): boolean {
    return this.props.autoSyncEnabled;
  }

  isOfflineModeEnabled(): boolean {
    return this.props.offlineModeEnabled;
  }

  getUnits(): IUserPreferences["units"] {
    return { ...this.props.units };
  }

  updateLanguage(language: Language): void {
    this.props.language = language;
    this.validate();
  }

  updateTheme(theme: ThemePreference): void {
    this.props.theme = theme;
    this.validate();
  }

  setNotificationsEnabled(enabled: boolean): void {
    this.props.notificationsEnabled = enabled;
    this.validate();
  }

  setAutoSyncEnabled(enabled: boolean): void {
    this.props.autoSyncEnabled = enabled;
    this.validate();
  }

  setOfflineModeEnabled(enabled: boolean): void {
    this.props.offlineModeEnabled = enabled;
    this.validate();
  }

  updateUnits(units: Partial<IUserPreferences["units"]>): void {
    this.props.units = { ...this.props.units, ...units };
    this.validate();
  }

  public validate(): void {
    this._isValid = true;
    // Les validations sont déjà faites dans les value objects
  }

  static create(
    createProps: CreateUserPreferencesProps = {},
    id: string
  ): Result<UserPreferences> {
    try {
      const languageRes = createProps.language
        ? Language.create(createProps.language)
        : Language.createDefault();

      const themeRes = createProps.theme
        ? ThemePreference.create(createProps.theme)
        : ThemePreference.createDefault();

      const combinedRes = Result.combine([languageRes, themeRes]);
      if (combinedRes.isFailure) return Result.fail(formatError(combinedRes));

      const preferences = new UserPreferences({
        id,
        props: {
          language: languageRes.val,
          theme: themeRes.val,
          notificationsEnabled: createProps.notificationsEnabled ?? true,
          autoSyncEnabled: createProps.autoSyncEnabled ?? true,
          offlineModeEnabled: createProps.offlineModeEnabled ?? false,
          units: {
            weight: createProps.units?.weight ?? "kg",
            height: createProps.units?.height ?? "cm",
            temperature: createProps.units?.temperature ?? "celsius",
          },
        },
      });

      return Result.ok(preferences);
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  static createDefault(id: AggregateID): Result<UserPreferences> {
    try {
      const languageRes = Language.createDefault();
      const themeRes = ThemePreference.createDefault();

      const combinedRes = Result.combine([languageRes, themeRes]);
      if (combinedRes.isFailure) return Result.fail(formatError(combinedRes));

      const preferences = new UserPreferences({
        id,
        props: {
          language: languageRes.val,
          theme: themeRes.val,
          notificationsEnabled: true,
          autoSyncEnabled: true,
          offlineModeEnabled: false,
          units: {
            weight: "kg",
            height: "cm",
            temperature: "celsius",
          },
        },
      });

      return Result.ok(preferences);
    } catch (e: unknown) {
      return handleError(e);
    }
  }
}
