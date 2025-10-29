import { Result } from '@shared';
import { GoogleUserInfo } from '../../models';

export interface IGoogleAuthAdapter {
  /**
   * Récupère les informations utilisateur depuis Google
   */
  getUserInfo(): Promise<Result<GoogleUserInfo>>;

  /**
   * Vérifie si l'utilisateur est authentifié
   */
  isAuthenticated(): Promise<boolean>;

  /**
   * Déconnecte l'utilisateur
   */
  logout(): Promise<Result<void>>;
}
