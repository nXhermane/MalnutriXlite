import { AggregateID } from '@shared';

export interface UserDto {
  id: AggregateID;
  firebaseId: string;
  email: string;
  name: string;
  avatar?: string;
  profile?: UserProfileDto;
  preferences: UserPreferencesDto;
  lastLoginAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfileDto {
  id: AggregateID;
  specialty: string;
  institution?: string;
  licenseNumber?: string;
  certifications: string[];
  bio?: string;
  yearsOfExperience?: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferencesDto {
  id: AggregateID;
  language: string;
  theme: string;
  notificationsEnabled: boolean;
  autoSyncEnabled: boolean;
  offlineModeEnabled: boolean;
  units: {
    weight: string;
    height: string;
    temperature: string;
  };
  createdAt: string;
  updatedAt: string;
}
