export interface FirebaseUserInfo {
  uid: string; // ID unique Firebase de l'utilisateur
  displayName: string | null; // Nom d'affichage complet
  email: string | null; // Email de l'utilisateur
  photoURL: string | null; // URL de la photo de profil
  isNewUser?: boolean; // C'est un nouveau utilisateur
}

/**
 * Données pour la mise à jour du profil utilisateur
 */
export interface UpdateProfileData {
  displayName?: string; // Nom d'affichage à mettre à jour
  photoURL?: string; // URL de la photo de profil à mettre à jour
}
