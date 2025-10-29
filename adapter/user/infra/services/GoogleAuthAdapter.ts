import { IGoogleAuthAdapter, GoogleUserInfo } from '@core/user';
import { Result } from '@shared';
import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { AUTH_CONFIG } from '../../../config/auth';

export class GoogleAuthAdapterExpoImpl implements IGoogleAuthAdapter {
  constructor() {
    this.configure();
  }

  private configure() {
    GoogleSignin.configure({
      webClientId: AUTH_CONFIG.googleWebId,
      scopes: [...AUTH_CONFIG.scopes],
      offlineAccess: true,
    });
  }

  async getUserInfo(): Promise<Result<GoogleUserInfo>> {
    try {
      const userInfo = await GoogleSignin.getCurrentUser();
      if (!userInfo) {
        return Result.fail('No authenticated user');
      }

      const { user } = userInfo;
      const googleUserInfo: GoogleUserInfo = {
        sub: user.id,
        name: user.name,
        given_name: user.givenName,
        family_name: user.familyName,
        picture: user.photo,
        email: user.email,
      };

      return Result.ok(googleUserInfo);
    } catch (error: any) {
      if (isErrorWithCode(error)) {
        switch (error.code) {
          case statusCodes.SIGN_IN_REQUIRED:
            return Result.fail('User not authenticated');
          default:
            return Result.fail(`Google auth error: ${error.message}`);
        }
      }
      return Result.fail(`Unexpected error: ${error.message}`);
    }
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      const userInfo = await GoogleSignin.getCurrentUser();
      return userInfo !== null;
    } catch {
      return false;
    }
  }

  async logout(): Promise<Result<void>> {
    try {
      await GoogleSignin.signOut();
      return Result.ok(undefined);
    } catch (error: any) {
      return Result.fail(`Logout failed: ${error.message}`);
    }
  }
}
