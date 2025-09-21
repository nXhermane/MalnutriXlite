import { GenerateUniqueId, Email, FullName, Result, formatError, handleError } from "@shared";
import { User, UserPreferences, GoogleUserInfo } from "../models";

export class UserFactory {
  constructor(private idGenerator: GenerateUniqueId) {}

  createFromGoogleAuth(googleUser: GoogleUserInfo): Result<User> {
    try {
      const userId = String(this.idGenerator.generate().toValue());
      const preferencesId = String(this.idGenerator.generate().toValue());

      // Créer les Value Objects
      const emailResult = Email.create(googleUser.email);
      const nameResult = FullName.create(googleUser.name);

      const combinedRes = Result.combine([emailResult, nameResult]);
      if (combinedRes.isFailure) {
        return Result.fail(formatError(combinedRes, 'UserFactory'));
      }

      const preferences = UserPreferences.createDefault(preferencesId);
      const now = new Date();

      const user = new User({
        id: userId,
        props: {
          googleId: googleUser.sub,
          email: emailResult.val,
          name: nameResult.val,
          avatar: googleUser.picture,
          preferences,
          lastLoginAt: now,
        },
      });

      return Result.ok(user);
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  createEmptyUser(googleUser: GoogleUserInfo): Result<User> {
    try {
      const userId = String(this.idGenerator.generate().toValue());
      const preferencesId = String(this.idGenerator.generate().toValue());

      // Créer les Value Objects
      const emailResult = Email.create(googleUser.email);
      const nameResult = FullName.create(googleUser.name);

      const combinedRes = Result.combine([emailResult, nameResult]);
      if (combinedRes.isFailure) {
        return Result.fail(formatError(combinedRes, 'UserFactory'));
      }

      const preferences = UserPreferences.createDefault(preferencesId);
      const now = new Date();

      const user = new User({
        id: userId,
        props: {
          googleId: googleUser.sub,
          email: emailResult.val,
          name: nameResult.val,
          avatar: googleUser.picture,
          preferences,
          lastLoginAt: now,
        },
      });

      return Result.ok(user);
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  createUserWithProfile(
    googleUser: GoogleUserInfo,
    profileData: { specialty: string; institution?: string }
  ): Result<User> {
    const userResult = this.createFromGoogleAuth(googleUser);

    if (userResult.isFailure) {
      return userResult;
    }

    // TODO: Add profile creation logic here when needed
    // const profileId = this.idGenerator.generate().toValue();
    // const profile = UserProfile.create(profileData, profileId);
    // userResult.val.updateProfile(profile);

    return userResult;
  }
}
