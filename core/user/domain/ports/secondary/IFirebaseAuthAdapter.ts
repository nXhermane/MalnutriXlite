import { Result } from '@shared';
import { FirebaseUserInfo, UpdateProfileData } from '../../models';

export interface IFirebaseAuthAdapter {
  /**
   * Authentifie l'utilisateur via Firebase et retourne ses informations
   */
  login(): Promise<Result<FirebaseUserInfo>>;

  /**
   * Récupère les informations utilisateur depuis Firebase
   */
  getUserInfo(): Promise<Result<FirebaseUserInfo>>;

  /**
   * Vérifie si l'utilisateur est authentifié
   */
  isAuthenticated(): Promise<boolean>;

  /**
   * Déconnecte l'utilisateur
   */
  logout(): Promise<Result<void>>;

  /**
   * Met à jour le profil utilisateur Firebase
   */
  updateProfil(
    profileData: UpdateProfileData
  ): Promise<Result<FirebaseUserInfo>>;
}
