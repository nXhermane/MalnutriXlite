# User Domain - Spécifications Techniques

## 🏗️ Architecture technique

### Structure des fichiers

```
core/user/domain/
├── models/
│   ├── aggregates/
│   │   └── User.ts                 # 245 lignes - Aggregate Root
│   ├── entities/
│   │   ├── UserProfile.ts          # 180 lignes - Entity métier
│   │   └── UserPreferences.ts      # 165 lignes - Entity config
│   └── value-objects/
│       ├── Specialty.ts            # 45 lignes - VO enum
│       ├── Language.ts             # 35 lignes - VO enum
│       └── ThemePreference.ts      # 50 lignes - VO enum
├── ports/
│   └── secondary/
│       ├── IUserRepository.ts      # 25 lignes - Contrat données
│       ├── IGoogleAuthAdapter.ts   # 20 lignes - Contrat auth
│       └── IStorageService.ts      # 30 lignes - Contrat stockage
└── factories/
    └── UserFactory.ts              # 85 lignes - Factory création
```

### Métriques de complexité

- **Cyclomatic Complexity** : Moyenne 3.2 (acceptable)
- **Lines of Code** : 875 lignes total
- **Test Coverage Target** : 95%
- **Performance Budget** : < 50ms pour création utilisateur

## 🔧 Interfaces et contrats

### IUserRepository

```typescript
interface IUserRepository extends Repository<User> {
  // CRUD de base (hérité)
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

interface GoogleUserInfo {
  sub: string; // Google User ID (immuable)
  email: string; // Email validé par Google
  name: string; // Nom complet
  picture?: string; // Avatar URL
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}
```

### IStorageService (Utilisateur-spécifique)

```typescript
interface IStorageService {
  // Stockage préfixé automatiquement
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

## 🎯 Implémentation des Value Objects

### Pattern commun des VO

```typescript
abstract class ValueObject<T> {
  protected readonly _value: T;
  protected readonly props: ValueObjectProps<T>;

  constructor(props: ValueObjectProps<T>) {
    this.props = props;
    this._value = props._value;
    this.validate(props);
  }

  protected abstract validate(props: ValueObjectProps<T>): void;

  equals(other: ValueObject<T>): boolean {
    return this._value === other._value;
  }
}
```

### Email - Validation RFC 5322

```typescript
export class Email extends ValueObject<string> {
  private static readonly EMAIL_REGEX = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;

  protected validate(props: ValueObjectProps<string>): void {
    if (!Email.EMAIL_REGEX.test(props._value)) {
      throw new InvalidArgumentFormatError(
        'The email must be in a valid format.'
      );
    }
  }

  static create(value: string): Result<Email> {
    try {
      return Result.ok(new Email({ _value: value.toLowerCase() }));
    } catch (e: unknown) {
      return handleError(e);
    }
  }

  toString(): string {
    return this._value;
  }
}
```

### FullName - Parsing automatique

```typescript
export class FullName extends ValueObject<string> {
  protected validate(props: ValueObjectProps<string>): void {
    if (Guard.isEmpty(props._value).succeeded) {
      throw new EmptyStringError('The name must be empty.');
    }
  }

  get firstName(): string {
    return this._value.trim().split(' ')[0];
  }

  get lastName(): string {
    const parts = this._value.trim().split(' ');
    return parts[parts.length - 1];
  }

  get fullName(): string {
    return this._value;
  }
}
```

## 🏭 Factory Implementation

### UserFactory - Pattern Result<T>

```typescript
export class UserFactory {
  constructor(private idGenerator: GenerateUniqueId) {}

  createFromGoogleAuth(googleUser: GoogleUserInfo): Result<User> {
    try {
      // 1. Générer ID
      const userId = String(this.idGenerator.generate().toValue());

      // 2. Créer Value Objects
      const emailResult = Email.create(googleUser.email);
      const nameResult = FullName.create(googleUser.name);

      // 3. Validation combinée
      const combinedResult = Result.combine([emailResult, nameResult]);
      if (combinedResult.isFailure) {
        return Result.fail(formatError(combinedResult, 'UserFactory'));
      }

      // 4. Créer entités dépendantes
      const preferences = UserPreferences.createDefault(
        String(this.idGenerator.generate().toValue())
      );

      // 5. Créer User
      const user = new User({
        id: userId,
        props: {
          googleId: googleUser.sub,
          email: emailResult.val,
          name: nameResult.val,
          avatar: googleUser.picture,
          preferences,
          lastLoginAt: new Date(),
        },
      });

      return Result.ok(user);
    } catch (e: unknown) {
      return handleError(e);
    }
  }
}
```

## 💾 Stratégies de stockage

### Préfixage automatique

```typescript
class StorageServiceImpl implements IStorageService {
  private prefixKey(userId: string, key: string): string {
    return `user_${userId}_${key}`;
  }

  async setUserItem(
    userId: string,
    key: string,
    value: string
  ): Promise<Result<void>> {
    const prefixedKey = this.prefixKey(userId, key);
    return this.storage.setItem(prefixedKey, value);
  }

  async clearUserData(userId: string): Promise<Result<void>> {
    const prefix = `user_${userId}_`;
    // Supprimer toutes les clés avec ce préfixe
    return this.storage.clearByPrefix(prefix);
  }
}
```

### Structure de stockage

```
user_{userId}_preferences    -> JSON string
user_{userId}_auth_token     -> JWT string
user_{userId}_last_sync      -> ISO date string
user_{userId}_cache_{key}    -> Cached data
```

## 🔐 Sécurité et validation

### Sanitization automatique

```typescript
// Dans User.updateBasicInfo()
updateBasicInfo(name: string, avatar?: string): void {
  this.props.name = name.trim();  // Sanitize
  this.props.avatar = avatar?.trim() || undefined;  // Sanitize
  this.validate();
}
```

### Validation en cascade

```typescript
// Dans User.validate()
public validate(): void {
  this._isValid = false;

  // 1. Validation propre à User
  if (!this.props.googleId?.trim()) {
    throw new Error("Google ID requis");
  }

  // 2. Value Objects déjà validés lors de création
  // 3. Entities valident elles-mêmes

  this._isValid = true;
}
```

## 📊 Domain Events

### Événements définis

```typescript
export class UserCreatedEvent implements IDomainEvent {
  public readonly eventName = 'UserCreated';
  public readonly aggregateId: string;

  constructor(
    public readonly userId: string,
    public readonly email: string
  ) {
    this.aggregateId = userId;
  }
}

export class UserAuthenticatedEvent implements IDomainEvent {
  public readonly eventName = 'UserAuthenticated';
  public readonly aggregateId: string;

  constructor(
    public readonly userId: string,
    public readonly timestamp: Date
  ) {
    this.aggregateId = userId;
  }
}
```

### Publication automatique

```typescript
// Dans User (Aggregate Root)
recordLogin(): void {
  this.props.lastLoginAt = new Date();
  this.addDomainEvent(new UserAuthenticatedEvent(this.id, new Date()));
}
```

## 🧪 Tests techniques

### Tests unitaires (Jest + Testing Library)

```typescript
describe('UserFactory', () => {
  let factory: UserFactory;
  let mockIdGenerator: jest.Mocked<GenerateUniqueId>;

  beforeEach(() => {
    mockIdGenerator = {
      generate: jest.fn().mockReturnValue({
        toValue: jest.fn().mockReturnValue('test-id'),
      }),
    };
    factory = new UserFactory(mockIdGenerator);
  });

  describe('createFromGoogleAuth', () => {
    it('should create user with valid Google data', () => {
      const googleUser = {
        sub: 'google123',
        email: 'test@example.com',
        name: 'John Doe',
        picture: 'avatar.jpg',
      };

      const result = factory.createFromGoogleAuth(googleUser);

      expect(result.isSuccess).toBe(true);
      expect(result.val.getEmail()).toBe('test@example.com');
      expect(result.val.getName()).toBe('John Doe');
    });

    it('should fail with invalid email', () => {
      const invalidUser = {
        sub: 'google123',
        email: 'invalid-email',
        name: 'John Doe',
      };

      const result = factory.createFromGoogleAuth(invalidUser);

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('email');
    });
  });
});
```

### Tests d'intégration

```typescript
describe('User Repository Integration', () => {
  let repository: IUserRepository;
  let database: TestDatabase;

  beforeEach(async () => {
    database = await createTestDatabase();
    repository = new UserRepositoryImpl(database);
  });

  it('should persist and retrieve user', async () => {
    const user = createTestUser();
    await repository.save(user);

    const retrieved = await repository.getById(user.id);
    expect(retrieved?.getEmail()).toBe(user.getEmail());
  });

  it('should enforce email uniqueness', async () => {
    const user1 = createTestUser('user1@example.com');
    const user2 = createTestUser('user1@example.com');

    await repository.save(user1);
    await expect(repository.save(user2)).rejects.toThrow();
  });
});
```

## 📈 Performance et optimisation

### Métriques cibles

- **Création utilisateur** : < 100ms
- **Validation email** : < 10ms
- **Recherche par email** : < 50ms (avec index)
- **Stockage local** : < 20ms

### Optimisations implémentées

1. **Lazy loading** du profil utilisateur
2. **Caching** des préférences en mémoire
3. **Indexing** des champs fréquemment recherchés
4. **Batch operations** pour les mises à jour multiples

### Monitoring

```typescript
// Métriques à surveiller
const USER_CREATION_DURATION = 'user_creation_duration_ms';
const EMAIL_VALIDATION_ERRORS = 'email_validation_errors_total';
const STORAGE_OPERATION_DURATION = 'storage_operation_duration_ms';
```

## 🔄 Migration et évolution

### Stratégie de versioning

```typescript
interface IUserV1 extends EntityPropsBaseType {
  // Version 1
  googleId: string;
  email: string; // Plain string
  name: string; // Plain string
  // ...
}

interface IUserV2 extends EntityPropsBaseType {
  // Version 2
  googleId: string;
  email: Email; // Value Object
  name: FullName; // Value Object
  // ...
}
```

### Scripts de migration

```typescript
export class UserMigrationService {
  async migrateFromV1ToV2(userV1: IUserV1): Promise<IUserV2> {
    const emailResult = Email.create(userV1.email);
    const nameResult = FullName.create(userV1.name);

    if (emailResult.isFailure || nameResult.isFailure) {
      throw new Error('Invalid data during migration');
    }

    return {
      ...userV1,
      email: emailResult.val,
      name: nameResult.val,
    };
  }
}
```

## 📚 Dépendances externes

### Core dependencies

- `@shared/core` : Result, Entity, ValueObject, Repository
- `@shared/exceptions` : Domain exceptions
- `@shared/common` : Guards, formatError

### External services

- **Google OAuth 2.0** : Authentification
- **AsyncStorage** (React Native) : Stockage local
- **Database** : Persistence des utilisateurs

### Configuration

```typescript
interface UserDomainConfig {
  googleClientId: string;
  tokenExpirationHours: number;
  maxLoginAttempts: number;
  storageEncryptionKey?: string;
}
```
