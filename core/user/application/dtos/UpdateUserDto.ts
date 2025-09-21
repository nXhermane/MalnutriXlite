export interface UpdateUserDto {
  name?: string;
  avatar?: string;
  profile?: {
    specialty?: string;
    institution?: string;
    licenseNumber?: string;
    certifications?: string[];
    bio?: string;
    yearsOfExperience?: number;
  };
  preferences?: {
    language?: string;
    theme?: string;
    notificationsEnabled?: boolean;
    autoSyncEnabled?: boolean;
    offlineModeEnabled?: boolean;
    units?: {
      weight?: 'kg' | 'lbs';
      height?: 'cm' | 'in';
      temperature?: 'celsius' | 'fahrenheit';
    };
  };
}
