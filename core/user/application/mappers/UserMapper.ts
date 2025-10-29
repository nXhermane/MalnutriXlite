import { ApplicationMapper } from '@shared';
import { User } from '../../domain';
import { UserDto } from '../dtos';

export class UserMapper implements ApplicationMapper<User, UserDto> {
  toResponse(user: User): UserDto {
    return {
      id: user.id,
      firebaseId: user.getFirebaseId(),
      email: user.getEmail(),
      name: user.getName(),
      avatar: user.getAvatar(),
      profile: user.getProfile()
        ? {
            id: user.getProfile()!.id,
            specialty: user.getProfile()!.getSpecialty(),
            institution: user.getProfile()!.getInstitution(),
            licenseNumber: user.getProfile()!.getLicenseNumber(),
            certifications: user.getProfile()!.getCertifications(),
            bio: user.getProfile()!.getBio(),
            yearsOfExperience: user.getProfile()!.getYearsOfExperience(),
            createdAt: user.getProfile()!.createdAt,
            updatedAt: user.getProfile()!.updatedAt,
          }
        : undefined,
      preferences: {
        id: user.getPreferences().id,
        language: user.getPreferences().getLanguage(),
        theme: user.getPreferences().getTheme(),
        notificationsEnabled: user.getPreferences().isNotificationsEnabled(),
        autoSyncEnabled: user.getPreferences().isAutoSyncEnabled(),
        offlineModeEnabled: user.getPreferences().isOfflineModeEnabled(),
        units: user.getPreferences().getUnits(),
        createdAt: user.getPreferences().createdAt,
        updatedAt: user.getPreferences().updatedAt,
      },
      lastLoginAt: user.getLastLoginAt(),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
