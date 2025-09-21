import { Repository } from "@shared";
import { User } from "../../models";

export interface IUserRepository extends Repository<User> {
  /**
   * Trouve un utilisateur par son Google ID
   */
  findByGoogleId(googleId: string): Promise<User | null>;

  /**
   * Trouve un utilisateur par son email
   */
  findByEmail(email: string): Promise<User | null>;

  /**
   * Vérifie si un utilisateur existe avec cet email
   */
  existsByEmail(email: string): Promise<boolean>;

  /**
   * Met à jour la dernière connexion d'un utilisateur
   */
  updateLastLogin(userId: string): Promise<void>;
}
