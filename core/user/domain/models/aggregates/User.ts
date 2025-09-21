import { AggregateRoot, EntityPropsBaseType, Result, handleError } from "@shared";
import { Email, FullName } from "@shared";
import { UserProfile, UserPreferences } from "../entities";

export interface IUser extends EntityPropsBaseType {
  // Données Google Auth (base)
  googleId: string;
  email: Email;
  name: FullName;
  avatar?: string;

  // Données métier (optionnelles au départ)
  profile?: UserProfile;
  preferences: UserPreferences;

  // Métadonnées métier
  lastLoginAt: Date;
}



export interface GoogleUserInfo {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

export class User extends AggregateRoot<IUser> {
  getGoogleId(): string {
    return this.props.googleId;
  }

  getEmail(): string {
    return this.props.email.toString();
  }

  getName(): string {
    return this.props.name.toString();
  }

  getAvatar(): string | undefined {
    return this.props.avatar;
  }

  getProfile(): UserProfile | undefined {
    return this.props.profile;
  }

  getPreferences(): UserPreferences {
    return this.props.preferences;
  }

  hasProfile(): boolean {
    return this.props.profile !== undefined;
  }

  getLastLoginAt(): Date {
    return this.props.lastLoginAt;
  }

  updateEmail(email: Email): void {
    this.props.email = email;
    this.validate();
  }

  updateName(name: FullName): void {
    this.props.name = name;
    this.validate();
  }

  updateAvatar(avatar: string): void {
    this.props.avatar = avatar?.trim() || undefined;
    this.validate();
  }

  updateProfile(profile: UserProfile): void {
    this.props.profile = profile;
    this.validate();
  }

  updatePreferences(preferences: UserPreferences): void {
    this.props.preferences = preferences;
    this.validate();
  }

  recordLogin(): void {
    this.props.lastLoginAt = new Date();
  }

  public validate(): void {
    this._isValid = false;

    if (!this.props.googleId || this.props.googleId.trim().length === 0) {
      throw new Error("L'ID Google est requis");
    }

    // Les Value Objects Email et FullName sont déjà validés
    this._isValid = true;
  }
}
