import { Result } from '@shared';

export interface IStorageService {
  /**
   * Stocke une valeur dans le stockage local pour un utilisateur spécifique
   */
  setUserItem(
    userId: string,
    key: string,
    value: string
  ): Promise<Result<void>>;

  /**
   * Récupère une valeur du stockage local pour un utilisateur spécifique
   */
  getUserItem(userId: string, key: string): Promise<Result<string | null>>;

  /**
   * Supprime une valeur du stockage local pour un utilisateur spécifique
   */
  removeUserItem(userId: string, key: string): Promise<Result<void>>;

  /**
   * Vide toutes les données d'un utilisateur spécifique
   */
  clearUserData(userId: string): Promise<Result<void>>;
}
