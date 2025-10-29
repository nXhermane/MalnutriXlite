import { handleError, left, Result, right, UseCase, FullName } from '@shared';
import { Specialty, Language, ThemePreference } from '../../../../domain';
import { UpdateUserRequest } from './Request';
import { UpdateUserResponse } from './Response';
import { UpdateUserDto } from '../../../dtos';
import { User, UserProfile, UserPreferences } from '../../../../domain';
import { IUserRepository } from '../../../../domain';
import { UserMapper } from '../../../mappers';

export class UpdateUserUseCase
  implements UseCase<UpdateUserRequest, UpdateUserResponse>
{
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly userMapper: UserMapper
  ) {}

  async execute(request: UpdateUserRequest): Promise<UpdateUserResponse> {
    try {
      // Récupérer l'utilisateur
      const user = await this.userRepository.getById(request.id);

      // Appliquer les mises à jour
      const { data } = request;

      // Mettre à jour le nom
      if (data.name) {
        const nameResult = FullName.create(data.name);
        if (nameResult.isFailure) {
          return left(new Error('Invalid name format'));
        }
        user.updateName(nameResult.val);
      }

      // Mettre à jour l'avatar
      if (data.avatar !== undefined) {
        user.updateAvatar(data.avatar);
      }

      // Mettre à jour le profile
      if (data.profile) {
        await this.updateUserProfile(user, data.profile);
      }

      // Mettre à jour les préférences
      if (data.preferences) {
        await this.updateUserPreferences(user, data.preferences);
      }

      // Sauvegarder
      await this.userRepository.save(user);

      // Retourner le DTO mis à jour
      const userDto = this.userMapper.toResponse(user);
      return right(Result.ok(userDto));
    } catch (e: unknown) {
      return left(handleError(e));
    }
  }

  private async updateUserProfile(
    user: User,
    profileData: NonNullable<UpdateUserDto['profile']>
  ) {
    let profile = user.getProfile();

    if (!profile) {
      // Créer un nouveau profile si inexistant
      profile = new UserProfile({
        id: `profile_${user.id}`,
        props: {
          specialty: Specialty.create('AUTRE').val, // Default
          institution: undefined,
          licenseNumber: undefined,
          certifications: [],
          bio: undefined,
          yearsOfExperience: undefined,
        },
      });
    }

    // Mettre à jour les champs
    if (profileData.specialty) {
      const specialtyResult = Specialty.create(profileData.specialty);
      if (specialtyResult.isSuccess) {
        profile.updateSpecialty(specialtyResult.val);
      }
    }

    if (profileData.institution !== undefined) {
      profile.updateInstitution(profileData.institution);
    }

    if (profileData.licenseNumber !== undefined) {
      profile.updateLicenseNumber(profileData.licenseNumber);
    }

    if (profileData.certifications) {
      // Remplacer toutes les certifications
      // D'abord supprimer toutes les certifications existantes
      const existingCerts = [...profile.getCertifications()];
      existingCerts.forEach(cert => profile.removeCertification(cert));

      // Puis ajouter les nouvelles
      profileData.certifications.forEach((cert: string) => {
        if (cert.trim()) {
          profile!.addCertification(cert.trim());
        }
      });
    }

    if (profileData.bio !== undefined) {
      profile.updateBio(profileData.bio);
    }

    if (profileData.yearsOfExperience !== undefined) {
      profile.updateYearsOfExperience(profileData.yearsOfExperience);
    }

    user.updateProfile(profile);
  }

  private async updateUserPreferences(
    user: User,
    prefsData: NonNullable<UpdateUserDto['preferences']>
  ) {
    const preferences = user.getPreferences();

    // Mettre à jour la langue
    if (prefsData.language) {
      const languageResult = Language.create(prefsData.language);
      if (languageResult.isSuccess) {
        preferences.updateLanguage(languageResult.val);
      }
    }

    // Mettre à jour le thème
    if (prefsData.theme) {
      const themeResult = ThemePreference.create(prefsData.theme);
      if (themeResult.isSuccess) {
        preferences.updateTheme(themeResult.val);
      }
    }

    // Mettre à jour les notifications
    if (prefsData.notificationsEnabled !== undefined) {
      preferences.setNotificationsEnabled(prefsData.notificationsEnabled);
    }

    // Mettre à jour la synchronisation
    if (prefsData.autoSyncEnabled !== undefined) {
      preferences.setAutoSyncEnabled(prefsData.autoSyncEnabled);
    }

    // Mettre à jour le mode hors ligne
    if (prefsData.offlineModeEnabled !== undefined) {
      preferences.setOfflineModeEnabled(prefsData.offlineModeEnabled);
    }

    // Mettre à jour les unités
    if (prefsData.units) {
      preferences.updateUnits(prefsData.units);
    }

    user.updatePreferences(preferences);
  }
}
