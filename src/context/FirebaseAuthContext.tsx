import { FirebaseAuthAdapterExpoImpl } from '@/adapter/user';
import { FirebaseUserInfo, UpdateProfileData } from '@core/user';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useToast } from './ToastContext';

type FirebaseAuthContextType = {
  user: FirebaseUserInfo | null;
  login: () => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (profileData: UpdateProfileData) => Promise<boolean>;
  isAuthenticated: boolean;
  loading: boolean;
  loginLoading: boolean;
  logoutLoading: boolean;
  updateProfileLoading: boolean;
  isNewUser: boolean;
};

export const FirebaseAuthContext = createContext<FirebaseAuthContextType>(
  {} as FirebaseAuthContextType
);

const firebaseAuthAdapter = new FirebaseAuthAdapterExpoImpl();
export interface FirebaseAuthProviderProps {
  children: ReactNode;
}

export const FirebaseAuthProvider: React.FC<FirebaseAuthProviderProps> = ({
  children,
}) => {
  const [user, setUser] = useState<FirebaseUserInfo | null>(null);
  const [isNewUser, setIsNewUser] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loginLoading, setLoginLoading] = useState<boolean>(false);
  const [logoutLoading, setLogoutLoading] = useState<boolean>(false);
  const [updateProfileLoading, setUpdateProfileLoading] =
    useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const toast = useToast();

  const checkAuthState = async () => {
    try {
      const authenticated = await firebaseAuthAdapter.isAuthenticated();
      setIsAuthenticated(authenticated);

      if (authenticated) {
        const userInfoResult = await firebaseAuthAdapter.getUserInfo();
        if (userInfoResult.isSuccess) {
          setUser(userInfoResult.val);
        }
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (): Promise<boolean> => {
    try {
      setLoginLoading(true);

      const loginResult = await firebaseAuthAdapter.login();

      if (loginResult.isSuccess) {
        setUser(loginResult.val);
        setIsNewUser(Boolean(loginResult.val.isNewUser));
        setIsAuthenticated(true);
        toast.show(
          'Success',
          'Connexion réussie',
          'Vous êtes maintenant connecté avec Firebase.'
        );
        return true;
      } else {
        const errorMessage = String(loginResult.err);
        console.log(errorMessage);
        // Détection des erreurs réseau spécifiques à Firebase
        if (
          errorMessage.includes('network') ||
          errorMessage.includes('unreachable') ||
          errorMessage.includes('timeout') ||
          errorMessage.includes('offline')
        ) {
          toast.show(
            'NetWork',
            'Problème de connexion internet',
            'Vérifiez votre connexion réseau et réessayez.'
          );
        }
        // Détection des erreurs Firebase Auth spécifiques
        else if (
          errorMessage.includes('auth/invalid-credential') ||
          errorMessage.includes('auth/invalid-verification-code')
        ) {
          toast.show(
            'Error',
            "Erreur d'authentification",
            "Les informations d'authentification sont invalides. Veuillez réessayer."
          );
        } else if (errorMessage.includes('auth/user-disabled')) {
          toast.show(
            'Error',
            'Compte désactivé',
            'Votre compte a été désactivé. Contactez le support.'
          );
        } else if (
          errorMessage.includes('auth/user-not-found') ||
          errorMessage.includes('auth/wrong-password')
        ) {
          toast.show(
            'Error',
            'Identifiants incorrects',
            'Email ou mot de passe incorrect. Veuillez vérifier vos informations.'
          );
        } else if (errorMessage.includes('auth/email-already-in-use')) {
          toast.show(
            'Error',
            'Email déjà utilisé',
            'Cette adresse email est déjà associée à un compte.'
          );
        } else if (errorMessage.includes('auth/weak-password')) {
          toast.show(
            'Error',
            'Mot de passe faible',
            'Le mot de passe doit contenir au moins 6 caractères.'
          );
        }
        // Détection des annulations utilisateur (pour compatibilité)
        else if (
          errorMessage.includes('USER_CANCELLED') ||
          errorMessage.includes('cancelled') ||
          errorMessage.includes('dismissed')
        ) {
          toast.show(
            'UserCancelled',
            'Connexion annulée',
            'Vous avez annulé le processus de connexion.'
          );
        }
        // Détection des erreurs Google Play Services
        else if (
          errorMessage.includes('Google Play Services') ||
          errorMessage.includes('play-services') ||
          errorMessage.includes('GoogleSignin')
        ) {
          toast.show(
            'Error',
            'Service Google indisponible',
            "Google Play Services n'est pas disponible sur cet appareil."
          );
        }
        // Erreur générique
        else {
          toast.show(
            'Error',
            'Erreur de connexion',
            "Une erreur inattendue s'est produite. Veuillez réessayer."
          );
        }

        return false;
      }
    } catch (error: any) {
      toast.show('Error', 'Erreur de connexion');
      return false;
    } finally {
      setLoginLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setLogoutLoading(true);

      const logoutResult = await firebaseAuthAdapter.logout();

      if (logoutResult.isSuccess) {
        setUser(null);
        setIsAuthenticated(false);
        toast.show(
          'Success',
          'Déconnexion réussie',
          'Vous avez été déconnecté de votre compte.'
        );
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Erreur de déconnexion inattendue';
      toast.show('Error', 'Erreur de déconnexion', errorMessage);
    } finally {
      setLogoutLoading(false);
    }
  };

  const updateProfile = async (
    profileData: UpdateProfileData
  ): Promise<boolean> => {
    try {
      setUpdateProfileLoading(true);

      const updateResult = await firebaseAuthAdapter.updateProfil(profileData);

      if (updateResult.isSuccess) {
        setUser(updateResult.val);
        toast.show(
          'Success',
          'Profil mis à jour',
          'Vos informations ont été mises à jour avec succès.'
        );
        return true;
      } else {
        const errorMessage = String(updateResult.err);
        console.log('Profile update error:', errorMessage);

        // Détection des erreurs réseau
        if (
          errorMessage.includes('network') ||
          errorMessage.includes('unreachable') ||
          errorMessage.includes('timeout') ||
          errorMessage.includes('offline')
        ) {
          toast.show(
            'NetWork',
            'Problème de connexion internet',
            'Vérifiez votre connexion réseau et réessayez.'
          );
        }
        // Détection des erreurs Firebase Auth spécifiques
        else if (errorMessage.includes('USER_DISABLED')) {
          toast.show(
            'Error',
            'Compte désactivé',
            'Votre compte a été désactivé. Contactez le support.'
          );
        } else if (errorMessage.includes('USER_NOT_FOUND')) {
          toast.show(
            'Error',
            'Utilisateur non trouvé',
            'Utilisateur non trouvé. Reconnectez-vous.'
          );
        } else if (errorMessage.includes('REQUIRES_RECENT_LOGIN')) {
          toast.show(
            'Error',
            'Reconnexion requise',
            'Vous devez vous reconnecter pour modifier votre profil.'
          );
        } else if (errorMessage.includes('No authenticated user')) {
          toast.show(
            'Error',
            'Utilisateur non connecté',
            'Vous devez être connecté pour modifier votre profil.'
          );
        } else if (errorMessage.includes('At least one field')) {
          toast.show(
            'Error',
            'Données manquantes',
            'Vous devez fournir au moins un champ (nom ou photo).'
          );
        }
        // Erreur générique
        else {
          toast.show(
            'Error',
            'Erreur de mise à jour',
            "Une erreur inattendue s'est produite lors de la mise à jour du profil."
          );
        }

        return false;
      }
    } catch (error: any) {
      toast.show('Error', 'Erreur de mise à jour du profil');
      return false;
    } finally {
      setUpdateProfileLoading(false);
    }
  };

  useEffect(() => {
    checkAuthState();
  }, []);

  return (
    <FirebaseAuthContext.Provider
      value={{
        user,
        login,
        logout,
        updateProfile,
        isAuthenticated,
        loading,
        loginLoading,
        logoutLoading,
        updateProfileLoading,
        isNewUser: isNewUser,
      }}
    >
      {children}
    </FirebaseAuthContext.Provider>
  );
};

export const useFirebaseAuth = (): FirebaseAuthContextType => {
  const context = useContext(FirebaseAuthContext);
  if (!context) {
    throw new Error('useFirebaseAuth must be used within FirebaseAuthProvider');
  }
  return context;
};
