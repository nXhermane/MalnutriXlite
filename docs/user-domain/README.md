# User Domain - Documentation Complète

## 🎯 Vue d'ensemble

Le domaine **User** gère l'authentification, les profils et les préférences des utilisateurs de l'application NutriPed. Il s'agit d'un bounded context critique qui assure la sécurité, la personnalisation et l'isolation des données utilisateur.

## 🏗️ Architecture

### Principes

- **Domain-Driven Design (DDD)** : Modélisation métier centrée domaine
- **Clean Architecture** : Séparation claire des couches
- **Result Pattern** : Gestion fonctionnelle des erreurs
- **Value Objects** : Immutabilité et validation métier

### Structure

```
core/user/domain/
├── models/
│   ├── aggregates/
│   │   └── User.ts              # Aggregate Root
│   ├── entities/
│   │   ├── UserProfile.ts       # Profil médical
│   │   └── UserPreferences.ts   # Préférences utilisateur
│   └── value-objects/
│       ├── Specialty.ts         # Spécialité médicale
│       ├── Language.ts          # Langue préférée
│       └── ThemePreference.ts   # Thème UI
├── ports/
│   └── secondary/
│       ├── IUserRepository.ts   # Accès données
│       ├── IGoogleAuthAdapter.ts # Authentification Google
│       └── IStorageService.ts   # Stockage local
└── factories/
    └── UserFactory.ts           # Création validée
```

## 📋 Fonctionnalités

### Authentification Google OAuth

- Connexion transparente via Google
- Validation automatique des tokens
- Gestion des sessions utilisateur

### Gestion des Profils

- **Informations de base** : Nom, email, avatar
- **Profil médical** : Spécialité, institution, certifications
- **Préférences** : Thème, langue, notifications

### Isolation des Données

- Stockage local préfixé par `userId`
- Séparation complète des données utilisateur
- Sécurité garantie même en multi-utilisateur

### Validation Métier

- **Email** : Format RFC valide
- **Nom** : Non vide, caractères autorisés
- **Spécialité** : Valeurs prédéfinies médicales
- **Préférences** : Valeurs enumérées valides

## 🔄 Workflows Principaux

### Création d'utilisateur

```mermaid
sequenceDiagram
    participant App
    participant GoogleAuth
    participant UserFactory
    participant UserRepository

    App->>GoogleAuth: Authentifier utilisateur
    GoogleAuth-->>App: GoogleUserInfo
    App->>UserFactory: createFromGoogleAuth(googleUser)
    UserFactory->>UserFactory: Valider Email & FullName
    UserFactory->>User: new User(props)
    UserFactory-->>App: Result<User>
    App->>UserRepository: save(user)
```

### Mise à jour du profil

```mermaid
sequenceDiagram
    participant UI
    participant User
    participant UserRepository

    UI->>User: updateEmail(newEmail)
    User->>User: Valider Email VO
    User->>UserRepository: save(user)
    UI->>User: updateProfile(newProfile)
    User->>User: Valider Specialty VO
    User->>UserRepository: save(user)
```

## 🎭 Value Objects

### Email

```typescript
class Email extends ValueObject<string> {
  // Validation regex email complète
  // Format: user@domain.tld
}
```

### FullName

```typescript
class FullName extends ValueObject<string> {
  // Validation non-vide
  // Getters: firstName, lastName, fullName
}
```

### Specialty

```typescript
enum SpecialtyType {
  PEDIATRIE = 'Pédiatrie',
  NUTRITION = 'Nutrition',
  // ... autres spécialités médicales
}
```

## 🏭 Factory Pattern

### UserFactory

```typescript
class UserFactory {
  constructor(private idGenerator: GenerateUniqueId) {}

  createFromGoogleAuth(googleUser: GoogleUserInfo): Result<User> {
    // 1. Générer ID utilisateur
    // 2. Créer Value Objects (Email, FullName)
    // 3. Valider avec Result.combine()
    // 4. Créer User avec props validées
    // 5. Retourner Result<User>
  }
}
```

### Gestion d'erreurs

```typescript
const emailResult = Email.create(googleUser.email);
const nameResult = FullName.create(googleUser.name);

const combinedResult = Result.combine([emailResult, nameResult]);
if (combinedResult.isFailure) {
  return Result.fail(formatError(combinedResult, 'UserFactory'));
}
```

## 💾 Stockage Utilisateur-Spécifique

### Interface IStorageService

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

### Implémentation avec préfixage

```typescript
class StorageService implements IStorageService {
  async setUserItem(userId: string, key: string, value: string) {
    const prefixedKey = `user_${userId}_${key}`;
    return this.storage.setItem(prefixedKey, value);
  }
}
```

## 📖 Utilisation

### Création d'utilisateur

```typescript
const factory = new UserFactory(idGenerator);
const googleUser: GoogleUserInfo = {
  sub: 'google_user_id',
  email: 'doctor@example.com',
  name: 'Dr. John Doe',
  picture: 'https://...',
};

const result = factory.createFromGoogleAuth(googleUser);
if (result.isSuccess) {
  const user = result.val;
  // Utiliser l'utilisateur créé
} else {
  // Gérer l'erreur
  console.error(result.error);
}
```

### Mise à jour des préférences

```typescript
const language = Language.create('fr');
const theme = ThemePreference.create('dark');

if (language.isSuccess && theme.isSuccess) {
  user.updatePreferences({
    language: language.val,
    theme: theme.val,
    notificationsEnabled: true,
  });
}
```

## 🧪 Testing

### Tests unitaires

```typescript
describe('UserFactory', () => {
  it('should create user from Google auth', () => {
    const googleUser = {
      /* ... */
    };
    const result = factory.createFromGoogleAuth(googleUser);

    expect(result.isSuccess).toBe(true);
    expect(result.val.getEmail()).toBe(googleUser.email);
  });

  it('should fail with invalid email', () => {
    const invalidUser = { email: 'invalid-email' };
    const result = factory.createFromGoogleAuth(invalidUser);

    expect(result.isFailure).toBe(true);
  });
});
```

## � Documentation Complète

### Domain Layer

- [Domain Model Details](./domain-model.md) - Modèle de domaine complet
- [Business Rules](./business-rules.md) - Règles métier détaillées
- [Technical Specifications](./technical-spec.md) - Spécifications techniques
- [API Reference](./api-reference.md) - Référence API complète

### Application Layer

- [Application Layer](./application-layer.md) - Couche Application complète
  - DTOs et Mappers
  - Use Cases (10 implémentés)
  - Services d'application
  - Patterns d'utilisation

## 🔗 Ressources Supplémentaires

- [ADR 006: User Domain Implementation](../adr/006-user-domain-implementation.md)
- [ADR 003: State Management Strategy](../adr/003-state-management-strategy.md)
- [ADR 004: UI Framework Selection](../adr/004-ui-framework-selection.md)
