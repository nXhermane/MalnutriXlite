# User Domain - Modèle de Domaine

## 📊 Vue d'ensemble du modèle

Le modèle de domaine User suit les principes DDD avec un Aggregate Root `User` qui orchestre les entités et value objects associés.

## 🏗️ Structure du modèle

### Diagramme de classes

```mermaid
classDiagram
    class User {
        +googleId: string
        +email: Email
        +name: FullName
        +avatar?: string
        +profile?: UserProfile
        +preferences: UserPreferences
        +lastLoginAt: Date

        +getGoogleId(): string
        +getEmail(): string
        +getName(): string
        +updateEmail(email: Email): void
        +updateName(name: FullName): void
        +updateProfile(profile: UserProfile): void
        +recordLogin(): void
    }

    class UserProfile {
        +specialty: Specialty
        +institution?: string
        +licenseNumber?: string
        +certifications: string[]
        +bio?: string
        +yearsOfExperience?: number

        +getSpecialty(): string
        +addCertification(cert: string): void
        +updateInstitution(inst: string): void
    }

    class UserPreferences {
        +language: Language
        +theme: ThemePreference
        +notificationsEnabled: boolean
        +autoSyncEnabled: boolean
        +offlineModeEnabled: boolean
        +units: UnitPreferences

        +updateLanguage(lang: Language): void
        +updateTheme(theme: ThemePreference): void
        +toggleNotifications(): void
    }

    class Email {
        <<Value Object>>
        +_value: string

        +create(value: string): Result<Email>
        +toString(): string
    }

    class FullName {
        <<Value Object>>
        +_value: string

        +create(name: string): Result<FullName>
        +get firstName(): string
        +get lastName(): string
        +toString(): string
    }

    class Specialty {
        <<Value Object>>
        +_value: SpecialtyType

        +create(value: SpecialtyType): Result<Specialty>
        +toString(): string
    }

    class Language {
        <<Value Object>>
        +_value: LanguageType

        +create(value: LanguageType): Result<Language>
        +toString(): string
    }

    class ThemePreference {
        <<Value Object>>
        +_value: ThemeType

        +create(value: ThemeType): Result<ThemePreference>
        +isDark(): boolean
        +isLight(): boolean
        +toString(): string
    }

    User --> Email
    User --> FullName
    User --> UserProfile
    User --> UserPreferences
    UserProfile --> Specialty
    UserPreferences --> Language
    UserPreferences --> ThemePreference
```

## 🎯 Aggregate Root - User

### Responsabilités

- **Racine d'agrégat** : Point d'entrée unique pour toutes les opérations
- **Cohérence métier** : Garantit l'intégrité des données utilisateur
- **Encapsulation** : Masque la complexité interne
- **Identity** : Porte l'identifiant unique de l'utilisateur

### Invariants métier

1. **Email unique** : Un email ne peut être utilisé que par un utilisateur
2. **Google ID immuable** : Le Google ID ne peut pas être modifié après création
3. **Profil cohérent** : Si un profil existe, il doit être valide
4. **Préférences toujours présentes** : Les préférences ont toujours une valeur par défaut

### État et transitions

```mermaid
stateDiagram-v2
    [*] --> Created: createFromGoogleAuth()
    Created --> Authenticated: recordLogin()
    Authenticated --> ProfileUpdated: updateProfile()
    ProfileUpdated --> PreferencesUpdated: updatePreferences()
    PreferencesUpdated --> Authenticated
    Authenticated --> [*]: delete()

    note right of Created
        État initial après
        création via Google Auth
    end note

    note right of Authenticated
        Utilisateur connecté
        et actif
    end note
```

## 📋 Entities

### UserProfile

**Sous-agrégat** gérant les informations professionnelles médicales.

#### Attributs

- `specialty: Specialty` - Spécialité médicale (obligatoire)
- `institution?: string` - Institution de rattachement
- `licenseNumber?: string` - Numéro de licence médicale
- `certifications: string[]` - Certifications obtenues
- `bio?: string` - Biographie professionnelle
- `yearsOfExperience?: number` - Années d'expérience

#### Règles métier

- Spécialité obligatoire pour les profils médicaux
- Certifications limitées à 100 caractères chacune
- Biographie limitée à 500 caractères
- Institution limitée à 100 caractères

### UserPreferences

**Sous-agrégat** gérant les préférences d'interface et de comportement.

#### Attributs

- `language: Language` - Langue préférée
- `theme: ThemePreference` - Thème d'interface
- `notificationsEnabled: boolean` - Notifications push
- `autoSyncEnabled: boolean` - Synchronisation automatique
- `offlineModeEnabled: boolean` - Mode hors ligne
- `units: UnitPreferences` - Préférences d'unités

#### Règles métier

- Valeurs par défaut pour tous les champs
- Thème doit être 'light', 'dark', ou 'system'
- Langue doit être une langue supportée

## 🎭 Value Objects

### Email

**Value Object** pour la validation des adresses email.

#### Validation

- Format RFC 5322 compliant
- Regex: `/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/`
- Minuscules automatiquement

#### Usage

```typescript
const emailResult = Email.create('doctor@example.com');
if (emailResult.isSuccess) {
  const email = emailResult.val;
  console.log(email.toString()); // 'doctor@example.com'
}
```

### FullName

**Value Object** pour les noms complets avec parsing automatique.

#### Fonctionnalités

- Validation non-vide
- Parsing prénom/nom automatique
- Getters spécialisés

#### Usage

```typescript
const nameResult = FullName.create('Dr. John Doe');
if (nameResult.isSuccess) {
  const name = nameResult.val;
  console.log(name.firstName); // 'Dr. John'
  console.log(name.lastName); // 'Doe'
  console.log(name.fullName); // 'Dr. John Doe'
}
```

### Specialty

**Value Object** pour les spécialités médicales prédéfinies.

#### Valeurs autorisées

```typescript
enum SpecialtyType {
  PEDIATRIE = 'Pédiatrie',
  NUTRITION = 'Nutrition',
  ENDOCRINOLOGIE = 'Endocrinologie',
  GASTROENTEROLOGIE = 'Gastroentérologie',
  AUTRE = 'Autre',
}
```

### Language & ThemePreference

**Value Objects** pour les préférences d'interface avec enums typés.

## 🔄 Relations et cardinalités

### Diagramme ER

```mermaid
erDiagram
    User ||--o| UserProfile : has
    User ||--|| UserPreferences : has
    UserProfile ||--|| Specialty : specialty
    UserPreferences ||--|| Language : language
    UserPreferences ||--|| ThemePreference : theme

    User {
        string googleId PK
        string email
        string name
        string avatar
        datetime lastLoginAt
        datetime createdAt
        datetime updatedAt
    }

    UserProfile {
        string specialty
        string institution
        string licenseNumber
        string_array certifications
        string bio
        int yearsOfExperience
    }

    UserPreferences {
        string language
        string theme
        boolean notificationsEnabled
        boolean autoSyncEnabled
        boolean offlineModeEnabled
        json units
    }
```

## 🏭 Factory et création

### UserFactory

**Factory externe** responsable de la création validée des utilisateurs.

#### Processus de création

```mermaid
flowchart TD
    A[GoogleUserInfo] --> B[Générer userId]
    B --> C[Créer Email VO]
    B --> D[Créer FullName VO]
    C --> E[Result.combine()]
    D --> E
    E --> F{Erreur?}
    F -->|Oui| G[Result.fail()]
    F -->|Non| H[Créer UserPreferences]
    H --> I[Créer User]
    I --> J[Result.ok(User)]
```

#### Gestion d'erreurs

```typescript
const emailResult = Email.create(googleUser.email);
const nameResult = FullName.create(googleUser.name);

const combinedResult = Result.combine([emailResult, nameResult]);
if (combinedResult.isFailure) {
  return Result.fail(formatError(combinedResult, 'UserFactory'));
}
```

## 💾 Contrats d'interface

### IUser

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
```

### IGoogleUserInfo

```typescript
interface GoogleUserInfo {
  sub: string; // Google User ID
  email: string; // Email address
  name: string; // Full name
  picture?: string; // Avatar URL
}
```

## 🔐 Invariants et contraintes

### Invariants globaux

1. **Unicité email** : Un email ne peut être associé qu'à un utilisateur
2. **Immuabilité Google ID** : Le Google ID ne change jamais
3. **Cohérence temporelle** : `lastLoginAt <= now()`
4. **Validité références** : Tous les VO doivent être valides

### Contraintes de domaine

- Email: format RFC valide
- Nom: non vide, ≤ 100 caractères
- Spécialité: valeur enum valide
- Certifications: ≤ 10 items, ≤ 100 caractères chacun
- Bio: ≤ 500 caractères
- Institution: ≤ 100 caractères

## 🎯 Patterns utilisés

### Repository Pattern

```typescript
interface IUserRepository extends Repository<User> {
  findByEmail(email: string): Promise<User | null>;
  findByGoogleId(googleId: string): Promise<User | null>;
  exists(email: string): Promise<boolean>;
}
```

### Observer Pattern (Domain Events)

```typescript
// Événements déclenchés
UserCreatedEvent;
UserAuthenticatedEvent;
UserProfileUpdatedEvent;
UserPreferencesUpdatedEvent;
```

### Specification Pattern (futur)

```typescript
// Pour queries complexes
const activeUsers = new ActiveUsersSpecification();
const users = repository.findSatisfying(activeUsers);
```
