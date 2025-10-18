import { User, UserProfile, UserPreferences } from "@core/user";
import {
  DomainDateTime,
  Email,
  formatError,
  FullName,
  InfraMapToDomainError,
  InfrastructureMapper,
  Result,
} from "@core/shared";
import { UserPersistenceDto } from "../dtos";

export class UserInfraMapper
  implements InfrastructureMapper<User, UserPersistenceDto>
{
  toPersistence(entity: User): UserPersistenceDto {
    const profile = entity.getProfile();
    const preferences = entity.getPreferences();

    return {
      id: entity.id as string,
      email: entity.getEmail(),
      fullName: entity.getName(),
      firebaseId: entity.getFirebaseId(),
      lastLoginAt: entity.getLastLoginAt(),
      profile: profile
        ? {
            id: profile.id as string,
            createdAt: profile.createdAt,
            updatedAt: profile.updatedAt,
            specialty: profile.getSpecialty(),
            institution: profile.getInstitution(),
            licenseNumber: profile.getLicenseNumber(),
            certifications: profile.getCertifications(),
            bio: profile.getBio(),
            yearsOfExperience: profile.getYearsOfExperience(),
          }
        : undefined,
      preferences: {
        id: preferences.id as string,
        createdAt: preferences.createdAt,
        updatedAt: preferences.updatedAt,
        language: preferences.getLanguage(),
        theme: preferences.getTheme(),
        units: preferences.getUnits(),
      },
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  toDomain(record: UserPersistenceDto): User {
    const emailRes = Email.create(record.email);
    const fullnameRes = FullName.create(record.fullName);
    const lastLoginAtRes = DomainDateTime.create(record.lastLoginAt);

    // Convertir le profile si présent
    let profile: UserProfile | undefined;
    if (record.profile) {
      const profileRes = UserProfile.create(
        {
          specialty: record.profile.specialty,
          institution: record.profile.institution,
          licenseNumber: record.profile.licenseNumber,
          certifications: record.profile.certifications,
          bio: record.profile.bio,
          yearsOfExperience: record.profile.yearsOfExperience,
        },
        record.profile.id
      );

      if (profileRes.isFailure) {
        throw new InfraMapToDomainError(
          formatError(profileRes, UserInfraMapper.name)
        );
      }
      const profileProps = profileRes.val.getProps();
      profile = new UserProfile({
        props: {
          certifications: profileProps.certifications,
          specialty: profileProps.specialty,
          bio: profileProps.bio,
          institution: profileProps.institution,
          licenseNumber: profileProps.licenseNumber,
          yearsOfExperience: profileProps.yearsOfExperience,
        },
        id: profileProps.id,
        createdAt: profileProps.createdAt,
        updatedAt: profileProps.updatedAt,
      });
    }

    // Convertir les préférences
    const preferencesRes = UserPreferences.create(
      {
        language: record.preferences.language,
        theme: record.preferences.theme,
        units: record.preferences.units,
      },
      record.preferences.id
    );

    if (preferencesRes.isFailure) {
      throw new InfraMapToDomainError(
        formatError(preferencesRes, UserInfraMapper.name)
      );
    }
    const preferencesProps = preferencesRes.val.getProps();
    const preferences = new UserPreferences({
      props: {
        autoSyncEnabled: preferencesProps.autoSyncEnabled,
        language: preferencesProps.language,
        notificationsEnabled: preferencesProps.notificationsEnabled,
        offlineModeEnabled: preferencesProps.offlineModeEnabled,
        theme: preferencesProps.theme,
        units: preferencesProps.units,
      },
      id: preferencesProps.id,
      createdAt: preferencesProps.createdAt,
      updatedAt: preferencesProps.updatedAt,
    });
 
    const combinedRes = Result.combine([emailRes, fullnameRes, lastLoginAtRes]);

    if (combinedRes.isFailure) {
      throw new InfraMapToDomainError(
        formatError(combinedRes, UserInfraMapper.name)
      );
    }

    return new User({
      id: record.id,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      props: {
        firebaseId: record.firebaseId,
        email: emailRes.val,
        name: fullnameRes.val,
        lastLoginAt: lastLoginAtRes.val,
        profile,
        preferences,
      },
    });
  }
}
