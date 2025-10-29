# User Domain - Référence API

## 📖 Classes et Interfaces

### User (Aggregate Root)

#### Constructeur

```typescript
constructor(props: {
  id: string;
  props: IUser;
})
```

#### Propriétés publiques

- `id: string` - Identifiant unique de l'utilisateur
- `props: IUser` - Propriétés métier (privées)

#### Getters

```typescript
getGoogleId(): string
getEmail(): string
getName(): string
getAvatar(): string | undefined
getProfile(): UserProfile | undefined
getPreferences(): UserPreferences
hasProfile(): boolean
getLastLoginAt(): Date
```

#### Méthodes métier

```typescript
updateEmail(email: Email): void
updateName(name: FullName): void
updateAvatar(avatar: string): void
updateProfile(profile: UserProfile): void
updatePreferences(preferences: UserPreferences): void
recordLogin(): void
validate(): void
```

### UserProfile (Entity)

#### Constructeur

```typescript
constructor(props: {
  id: string;
  props: IUserProfile;
})
```

#### Getters

```typescript
getSpecialty(): string
getInstitution(): string | undefined
getLicenseNumber(): string | undefined
getCertifications(): string[]
getBio(): string | undefined
getYearsOfExperience(): number | undefined
```

#### Méthodes métier

```typescript
updateSpecialty(specialty: Specialty): void
updateInstitution(institution: string): void
updateLicenseNumber(licenseNumber: string): void
addCertification(certification: string): void
removeCertification(certification: string): void
updateBio(bio: string): void
updateYearsOfExperience(years: number): void
```

### UserPreferences (Entity)

#### Constructeur

```typescript
constructor(props: {
  id: string;
  props: IUserPreferences;
})
```

#### Getters

```typescript
getLanguage(): string
getTheme(): string
getNotificationsEnabled(): boolean
getAutoSyncEnabled(): boolean
getOfflineModeEnabled(): boolean
getUnits(): UnitPreferences
```

#### Méthodes métier

```typescript
updateLanguage(language: Language): void
updateTheme(theme: ThemePreference): void
toggleNotifications(): void
toggleAutoSync(): void
toggleOfflineMode(): void
updateUnits(units: Partial<UnitPreferences>): void
```

### Value Objects

#### Email

```typescript
class Email extends ValueObject<string> {
  static create(value: string): Result<Email>;
  toString(): string;
  equals(other: Email): boolean;
}
```

#### FullName

```typescript
class FullName extends ValueObject<string> {
  static create(name: string): Result<FullName>;
  get firstName(): string;
  get lastName(): string;
  get fullName(): string;
  toString(): string;
  equals(other: FullName): boolean;
}
```

#### Specialty

```typescript
enum SpecialtyType {
  PEDIATRIE = 'Pédiatrie',
  NUTRITION = 'Nutrition',
  ENDOCRINOLOGIE = 'Endocrinologie',
  GASTROENTEROLOGIE = 'Gastroentérologie',
  AUTRE = 'Autre',
}

class Specialty extends ValueObject<SpecialtyType> {
  static create(value: SpecialtyType): Result<Specialty>;
  toString(): string;
  equals(other: Specialty): boolean;
}
```

#### Language

```typescript
enum LanguageType {
  EN = 'en',
  FR = 'fr',
  ES = 'es',
  DE = 'de',
  IT = 'it',
  PT = 'pt',
}

class Language extends ValueObject<LanguageType> {
  static create(value: LanguageType): Result<Language>;
  toString(): string;
  equals(other: Language): boolean;
}
```

#### ThemePreference

```typescript
enum ThemeType {
  LIGHT = 'light',
  DARK = 'dark',
  SYSTEM = 'system',
}

class ThemePreference extends ValueObject<ThemeType> {
  static create(value: ThemeType): Result<ThemePreference>;
  isDark(): boolean;
  isLight(): boolean;
  toString(): string;
  equals(other: ThemePreference): boolean;
}
```

## 🏭 UserFactory

### Constructeur

```typescript
constructor(idGenerator: GenerateUniqueId)
```

### Méthodes

```typescript
createFromGoogleAuth(googleUser: GoogleUserInfo): Result<User>
createEmptyUser(googleUser: GoogleUserInfo): Result<User>
createUserWithProfile(
  googleUser: GoogleUserInfo,
  profileData: { specialty: string; institution?: string }
): Result<User>
```

## 🔌 Ports (Interfaces)

### IUserRepository

```typescript
interface IUserRepository extends Repository<User> {
  // CRUD de base
  getById(id: AggregateID): Promise<User>;
  save(user: User): Promise<void>;
  delete(id: AggregateID): Promise<void>;

  // Queries métier
  findByEmail(email: string): Promise<User | null>;
  findByGoogleId(googleId: string): Promise<User | null>;
  exists(email: string): Promise<boolean>;
  findActiveUsers(): Promise<User[]>;
}
```

### IGoogleAuthAdapter

```typescript
interface IGoogleAuthAdapter {
  verifyToken(token: string): Promise<Result<GoogleUserInfo>>;
  refreshToken(refreshToken: string): Promise<Result<TokenPair>>;
  revokeToken(token: string): Promise<Result<void>>;
}
```

### IStorageService

```typescript
interface IStorageService {
  setUserItem(
    userId: string,
    key: string,
    value: string
  ): Promise<Result<void>>;
  getUserItem(userId: string, key: string): Promise<Result<string | null>>;
  removeUserItem(userId: string, key: string): Promise<Result<void>>;
  clearUserData(userId: string): Promise<Result<void>>;
}
```

## 📋 Types et Interfaces

### Interfaces de base

```typescript
interface IUser extends EntityPropsBaseType {
  googleId: string;
  email: Email;
  name: FullName;
  avatar?: string;
  profile?: UserProfile;
  preferences: UserPreferences;
  lastLoginAt: Date;
}

interface IUserProfile extends EntityPropsBaseType {
  specialty: Specialty;
  institution?: string;
  licenseNumber?: string;
  certifications: string[];
  bio?: string;
  yearsOfExperience?: number;
}

interface IUserPreferences extends EntityPropsBaseType {
  language: Language;
  theme: ThemePreference;
  notificationsEnabled: boolean;
  autoSyncEnabled: boolean;
  offlineModeEnabled: boolean;
  units: UnitPreferences;
}

interface GoogleUserInfo {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

interface UnitPreferences {
  weight: 'kg' | 'lbs';
  height: 'cm' | 'in';
  temperature: 'celsius' | 'fahrenheit';
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}
```

### Types utilitaires

```typescript
type SpecialtyType =
  | 'Pédiatrie'
  | 'Nutrition'
  | 'Endocrinologie'
  | 'Gastroentérologie'
  | 'Autre';
type LanguageType = 'en' | 'fr' | 'es' | 'de' | 'it' | 'pt';
type ThemeType = 'light' | 'dark' | 'system';
```

## 🎯 Domain Events

### UserCreatedEvent

```typescript
class UserCreatedEvent implements IDomainEvent {
  readonly eventName = 'UserCreated';
  readonly aggregateId: string;
  readonly userId: string;
  readonly email: string;
  readonly timestamp: Date;

  constructor(userId: string, email: string) {
    this.aggregateId = userId;
    this.userId = userId;
    this.email = email;
    this.timestamp = new Date();
  }
}
```

### UserAuthenticatedEvent

```typescript
class UserAuthenticatedEvent implements IDomainEvent {
  readonly eventName = 'UserAuthenticated';
  readonly aggregateId: string;
  readonly userId: string;
  readonly timestamp: Date;

  constructor(userId: string, timestamp: Date) {
    this.aggregateId = userId;
    this.userId = userId;
    this.timestamp = timestamp;
  }
}
```

### UserProfileUpdatedEvent

```typescript
class UserProfileUpdatedEvent implements IDomainEvent {
  readonly eventName = 'UserProfileUpdated';
  readonly aggregateId: string;
  readonly userId: string;
  readonly profileId: string;
  readonly timestamp: Date;

  constructor(userId: string, profileId: string) {
    this.aggregateId = userId;
    this.userId = userId;
    this.profileId = profileId;
    this.timestamp = new Date();
  }
}
```

### UserPreferencesUpdatedEvent

```typescript
class UserPreferencesUpdatedEvent implements IDomainEvent {
  readonly eventName = 'UserPreferencesUpdated';
  readonly aggregateId: string;
  readonly userId: string;
  readonly preferencesId: string;
  readonly timestamp: Date;

  constructor(userId: string, preferencesId: string) {
    this.aggregateId = userId;
    this.userId = userId;
    this.preferencesId = preferencesId;
    this.timestamp = new Date();
  }
}
```

## 📊 Result Types

### Success Results

```typescript
// Création réussie
Result.ok<User>; // { isSuccess: true, val: User }

// Récupération réussie
Result.ok<string | null>; // { isSuccess: true, val: "data" }

// Opération réussie
Result.ok<void>; // { isSuccess: true, val: undefined }
```

### Failure Results

```typescript
// Erreur de validation
Result.fail<string>; // { isFailure: true, error: "Email format invalid" }

// Erreur combinée
Result.fail<string>; // { isFailure: true, error: "Multiple validation errors..." }
```

## 🔄 Workflows d'utilisation

### Création d'utilisateur complet

```typescript
// 1. Authentification Google
const googleUser: GoogleUserInfo = {
  sub: 'google_123',
  email: 'doctor@example.com',
  name: 'Dr. John Doe',
  picture: 'https://...',
};

// 2. Création via Factory
const factory = new UserFactory(idGenerator);
const result = factory.createFromGoogleAuth(googleUser);

if (result.isFailure) {
  // Gérer l'erreur
  console.error(result.error);
  return;
}

const user = result.val;

// 3. Sauvegarde
await repository.save(user);

// 4. Événements déclenchés automatiquement
// UserCreatedEvent
```

### Mise à jour du profil

```typescript
// 1. Création des Value Objects
const specialtyResult = Specialty.create('Pédiatrie');
const institution = 'Hôpital Central';

if (specialtyResult.isFailure) {
  console.error(specialtyResult.error);
  return;
}

// 2. Création du profil
const profile = new UserProfile({
  id: generateId(),
  props: {
    specialty: specialtyResult.val,
    institution,
    certifications: ['Pédiatrie générale'],
    bio: 'Médecin pédiatre expérimenté',
    yearsOfExperience: 15,
  },
});

// 3. Mise à jour de l'utilisateur
user.updateProfile(profile);

// 4. Sauvegarde
await repository.save(user);

// 5. Événements déclenchés
// UserProfileUpdatedEvent
```

### Gestion des préférences

```typescript
// 1. Création des VO
const languageResult = Language.create('fr');
const themeResult = ThemePreference.create('dark');

if (languageResult.isFailure || themeResult.isFailure) {
  console.error('Invalid preferences');
  return;
}

// 2. Mise à jour
user.updatePreferences({
  language: languageResult.val,
  theme: themeResult.val,
  notificationsEnabled: true,
  autoSyncEnabled: true,
  offlineModeEnabled: false,
  units: { weight: 'kg', height: 'cm', temperature: 'celsius' },
});

// 3. Sauvegarde
await repository.save(user);
```

### Stockage local utilisateur-spécifique

```typescript
// 1. Sauvegarde des préférences
await storage.setUserItem(
  user.id,
  'preferences',
  JSON.stringify(user.getPreferences())
);

// 2. Récupération
const prefsResult = await storage.getUserItem(user.id, 'preferences');
if (prefsResult.isSuccess && prefsResult.val) {
  const preferences = JSON.parse(prefsResult.val);
  // Utiliser les préférences
}

// 3. Nettoyage à la déconnexion
await storage.clearUserData(user.id);
```

## 🚨 Gestion d'erreurs

### Types d'erreurs

```typescript
// Erreurs de validation
'Email format invalid';
'Name must not be empty';
'Invalid specialty value';

// Erreurs métier
'User with this email already exists';
'Google ID is required';

// Erreurs techniques
'Database connection failed';
'Storage quota exceeded';
```

### Patterns de gestion

```typescript
// Dans Application Layer
const result = await userService.createUser(googleUser);

if (result.isFailure) {
  // Log de l'erreur
  logger.error('User creation failed', { error: result.error });

  // Gestion par type d'erreur
  if (result.error.includes('email')) {
    return { status: 400, message: 'Invalid email format' };
  }
  if (result.error.includes('already exists')) {
    return { status: 409, message: 'User already exists' };
  }

  // Erreur générique
  return { status: 500, message: 'Internal server error' };
}

// Succès
return { status: 201, user: result.val };
```

## 📈 Métriques et monitoring

### Métriques à surveiller

```typescript
// Performance
USER_CREATION_DURATION: Histogram;
EMAIL_VALIDATION_DURATION: Histogram;
STORAGE_OPERATION_DURATION: Histogram;

// Erreurs
USER_CREATION_ERRORS: Counter;
EMAIL_VALIDATION_ERRORS: Counter;
STORAGE_ERRORS: Counter;

// Business
ACTIVE_USERS: Gauge;
NEW_USERS_DAILY: Counter;
PROFILE_COMPLETION_RATE: Histogram;
```

### Logs structurés

```typescript
// Création utilisateur
logger.info('User created', {
  userId: user.id,
  email: user.getEmail(),
  timestamp: new Date(),
});

// Erreur de validation
logger.warn('User creation failed', {
  error: result.error,
  googleUser: sanitizedGoogleUser,
  timestamp: new Date(),
});
```

## 🔗 Liens connexes

- [ADR 006: User Domain Implementation](../adr/006-user-domain-implementation.md)
- [Domain Model Details](./domain-model.md)
- [Business Rules](./business-rules.md)
- [Technical Specifications](./technical-spec.md)
