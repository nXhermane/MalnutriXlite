import { Repository, Email } from '@shared';
import { User } from '../../models';

export interface IUserRepository extends Repository<User> {
  /**
   * Trouve un utilisateur par son Firebase ID
   */
  findByFirebaseId(firebaseId: string): Promise<User | null>;

  /**
   * Trouve un utilisateur par son email
   */
  findByEmail(email: string): Promise<User | null>;

  /**
   * Vérifie si un utilisateur existe avec cet email
   */
  exists(email: Email): Promise<boolean>;

  /**
   * Met à jour la dernière connexion d'un utilisateur
   */
  updateLastLogin(userId: string): Promise<void>;
}
