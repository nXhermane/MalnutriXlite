import { EntityPersistenceDto } from '../../../shared';

export interface UserProfilePersistenceDto extends EntityPersistenceDto {
  specialty: string;
  institution?: string;
  licenseNumber?: string;
  certifications: string[];
  bio?: string;
  yearsOfExperience?: number;
}

export interface UserPreferencesPersistenceDto extends EntityPersistenceDto {
  language: string;
  theme: string;
  units: {
    weight: 'kg' | 'lbs';
    height: 'cm' | 'in';
    temperature: 'celsius' | 'fahrenheit';
  };
}

export interface UserPersistenceDto extends EntityPersistenceDto {
  email: string;
  fullName: string;
  firebaseId: string;
  lastLoginAt: string;
  profile?: UserProfilePersistenceDto;
  preferences: UserPreferencesPersistenceDto;
}
