export const USER_MAX_NAME_LENGTH = 100;
export const USER_MIN_AGE = 18;
export const USER_MAX_AGE = 120;
export const USER_DEFAULT_LANGUAGE = 'fr';
export const USER_SUPPORTED_LANGUAGES = ['fr', 'en', 'es', 'ar'] as const;
export const USER_DEFAULT_THEME = 'system' as const;
export const USER_SUPPORTED_THEMES = ['light', 'dark', 'system'] as const;
export const USER_SPECIALTIES = [
  'Médecin généraliste',
  'Pédiatre',
  'Nutritionniste',
  'Diététicien',
  'Endocrinologue',
  'Gastro-entérologue',
  'Autre',
] as const;
