import {
  GenerateUniqueId,
  Email,
  FullName,
  DomainDateTime,
  Result,
  formatError,
  handleError,
} from '@shared';
import { User, UserPreferences, FirebaseUserInfo } from '../models';

export class UserFactory {
  constructor(private idGenerator: GenerateUniqueId) {}

  createFromFirebase(firebaseUser: FirebaseUserInfo): Result<User> {
    try {
      const userId = String(this.idGenerator.generate().toValue());
      const preferencesId = String(this.idGenerator.generate().toValue());

      // Créer les Value Objects
      const emailResult = Email.create(firebaseUser.email || '');
      const nameResult = FullName.create(firebaseUser.displayName || '');

      const combinedRes = Result.combine([emailResult, nameResult]);
      if (combinedRes.isFailure) {
        return Result.fail(formatError(combinedRes, 'UserFactory'));
      }

      const preferencesResult = UserPreferences.createDefault(preferencesId);
      if (preferencesResult.isFailure) {
        return Result.fail(formatError(preferencesResult, 'UserFactory'));
      }

      const now = DomainDateTime.now();

      const user = new User({
        id: userId,
        props: {
          firebaseId: firebaseUser.uid,
          email: emailResult.val,
          name: nameResult.val,
          avatar: firebaseUser.photoURL || undefined,
          preferences: preferencesResult.val,
          lastLoginAt: now,
        },
      });

      return Result.ok(user);
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  createUserWithProfile(
    firebaseUser: FirebaseUserInfo,
    profileData: { specialty: string; institution?: string }
  ): Result<User> {
    const userResult = this.createFromFirebase(firebaseUser);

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
