import {
  getNetworkErrorMessage,
  isConnectedToInternet,
  isNetworkError,
} from '@/utils/networkUtils';
import {
  FirebaseUserInfo,
  IFirebaseAuthAdapter,
  UpdateProfileData,
} from '@core/user';
import auth from '@react-native-firebase/auth';
import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { Result } from '@shared';
import { AUTH_CONFIG } from '../../../config/auth';

/**
 * Implémentation Firebase Auth pour Expo
 * Gère la connexion utilisateur avec Google Sign-In et la mise à jour du profil utilisateur
 * Fournit les méthodes d'authentification compatibles avec l'architecture hexagonale
 */
export class FirebaseAuthAdapterExpoImpl implements IFirebaseAuthAdapter {
  constructor() {
    // this.configure();
  }

  private configure() {
    GoogleSignin.configure({
      webClientId: AUTH_CONFIG.googleWebId,
      scopes: [...AUTH_CONFIG.scopes],
      offlineAccess: true,
    });
  }

  async login(): Promise<Result<FirebaseUserInfo>> {
    try {
      // Vérifier la connectivité réseau avant de procéder
      const hasInternet = await isConnectedToInternet();
      if (!hasInternet) {
        return Result.fail('network error');
      }
      // 1. Obtenir le token depuis Google Sign-In
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });
      const response = await GoogleSignin.signIn();
      const idToken = response.data?.idToken;

      if (!idToken) {
        return Result.fail('Failed to obtain Google ID token');
      }

      // 2. Créer les credentials Firebase avec le token Google
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);

      // 3. Authentifier avec Firebase
      const userCredential =
        await auth().signInWithCredential(googleCredential);
      const firebaseUser = userCredential.user;

      // 4. Retourner les informations Firebase
      const firebaseUserInfo: FirebaseUserInfo = {
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName,
        email: firebaseUser.email,
        photoURL: firebaseUser.photoURL,
        isNewUser: userCredential.additionalUserInfo?.isNewUser,
      };

      return Result.ok(firebaseUserInfo);
    } catch (error: any) {
      if (isErrorWithCode(error)) {
        switch (error.code) {
          case statusCodes.IN_PROGRESS:
            return Result.fail(
              'CONNECTION_IN_PROGRESS:Une connexion Google est déjà en cours. Veuillez patienter.'
            );
          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            return Result.fail(
              "PLAY_SERVICES_ERROR:Google Play Services n'est pas disponible ou doit être mis à jour. Veuillez vérifier vos services Google Play."
            );
          case statusCodes.SIGN_IN_CANCELLED:
            return Result.fail(
              "USER_CANCELLED:Connexion Google annulée par l'utilisateur."
            );
          case statusCodes.SIGN_IN_REQUIRED:
            return Result.fail(
              'SIGN_IN_REQUIRED:Une connexion Google est requise pour continuer.'
            );
          default:
            return Result.fail(
              'Erreur lors de la connexion Google. Veuillez réessayer.'
            );
        }
      } else {
        // Vérifier si c'est une erreur réseau
        if (isNetworkError(error)) {
          const networkMessage = await getNetworkErrorMessage();
          return Result.fail(networkMessage);
        }
        return Result.fail(`Firebase auth error: ${error.message}`);
      }
    }
  }

  async getUserInfo(): Promise<Result<FirebaseUserInfo>> {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        return Result.fail('No authenticated user');
      }

      const firebaseUserInfo: FirebaseUserInfo = {
        uid: currentUser.uid,
        displayName: currentUser.displayName,
        email: currentUser.email,
        photoURL: currentUser.photoURL,
      };

      return Result.ok(firebaseUserInfo);
    } catch (error: any) {
      return Result.fail(`Firebase get user info error: ${error.message}`);
    }
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      const currentUser = auth().currentUser;
      return currentUser !== null;
    } catch {
      return false;
    }
  }

  async logout(): Promise<Result<void>> {
    try {
      await auth().signOut();
      await GoogleSignin.signOut();
      return Result.ok(undefined);
    } catch (error: any) {
      return Result.fail(`Logout failed: ${error.message}`);
    }
  }
  async updateProfil(
    profileData: UpdateProfileData
  ): Promise<Result<FirebaseUserInfo>> {
    try {
      // Vérifier la connectivité réseau avant de procéder
      const hasInternet = await isConnectedToInternet();
      if (!hasInternet) {
        return Result.fail('network error');
      }

      const currentUser = auth().currentUser;
      if (!currentUser) {
        return Result.fail('No authenticated user - cannot update profile');
      }

      // Validation basique des données d'entrée
      if (!profileData.displayName && !profileData.photoURL) {
        return Result.fail(
          'At least one field (displayName or photoURL) must be provided'
        );
      }

      // Mettre à jour le profil Firebase
      await currentUser.updateProfile({
        displayName: profileData.displayName,
        photoURL: profileData.photoURL,
      });

      // Recharger l'utilisateur pour obtenir les données mises à jour
      await currentUser.reload();
      const updatedUser = auth().currentUser;

      if (!updatedUser) {
        return Result.fail('Profile updated but failed to reload user data');
      }

      // Retourner les informations mises à jour
      const updatedFirebaseUserInfo: FirebaseUserInfo = {
        uid: updatedUser.uid,
        displayName: updatedUser.displayName,
        email: updatedUser.email,
        photoURL: updatedUser.photoURL,
      };

      return Result.ok(updatedFirebaseUserInfo);
    } catch (error: any) {
      // Vérifier si c'est une erreur réseau
      if (isNetworkError(error)) {
        const networkMessage = await getNetworkErrorMessage();
        return Result.fail(networkMessage);
      }

      // Erreurs Firebase Auth spécifiques
      if (error.code) {
        switch (error.code) {
          case 'auth/user-disabled':
            return Result.fail(
              'USER_DISABLED:Votre compte a été désactivé. Contactez le support.'
            );
          case 'auth/user-not-found':
            return Result.fail(
              'USER_NOT_FOUND:Utilisateur non trouvé. Reconnectez-vous.'
            );
          case 'auth/requires-recent-login':
            return Result.fail(
              'REQUIRES_RECENT_LOGIN:Vous devez vous reconnecter pour modifier votre profil.'
            );
          default:
            return Result.fail(
              `Firebase profile update error: ${error.message}`
            );
        }
      }

      return Result.fail(`Failed to update profile: ${error.message}`);
    }
  }
}
