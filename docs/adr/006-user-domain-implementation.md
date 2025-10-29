# ADR 006: User Domain Implementation

## Status

Accepted

## Context

L'application NutriPed nécessite un système robuste de gestion des utilisateurs pour supporter :

- **Authentification multi-utilisateur** : Connexion via Google OAuth
- **Profils médicaux** : Gestion des spécialités et informations professionnelles
- **Préférences utilisateur** : Thème, langue, notifications, etc.
- **Isolation des données** : Chaque utilisateur doit avoir ses propres données
- **Validation métier** : Contraintes sur emails, noms, spécialités
- **Évolutivité** : Support pour futures fonctionnalités utilisateur

Le système existant utilisait des approches ad-hoc qui ne respectaient pas les principes DDD et Clean Architecture.

## Decision

Nous implémentons un domaine User complet selon les principes DDD et Clean Architecture :

### Architecture DDD

- **Aggregate Root** : `User` comme racine d'agrégat
- **Entities** : `UserProfile`, `UserPreferences` (sous-agrégats)
- **Value Objects** : `Email`, `FullName`, `Specialty`, `Language`, `ThemePreference`
- **Domain Events** : `UserCreated`, `UserAuthenticated`, etc.
- **Factory** : `UserFactory` pour création validée

### Value Objects partagés

- Utilisation des VO existants : `Email` et `FullName` depuis `core/shared`
- Création de VO spécifiques : `Specialty`, `Language`, `ThemePreference`
- Validation métier centralisée dans les VO

### Factory Pattern avec Result<T>

```typescript
class UserFactory {
  createFromGoogleAuth(googleUser: GoogleUserInfo): Result<User> {
    // Validation des VO + création User
  }
}
```

### Ports et Adapters (Clean Architecture)

- **Ports secondaires** : `IUserRepository`, `IGoogleAuthAdapter`, `IStorageService`
- **Isolation infrastructure** : Repositories et services externes
- **Stockage utilisateur-spécifique** : Préfixage automatique par `userId`

### Gestion des erreurs

- **Result pattern** : `Result<User>` au lieu d'exceptions
- **Validation combinée** : `Result.combine()` pour valider plusieurs VO
- **Messages d'erreur** : `formatError()` pour messages standardisés

## Consequences

### Positives

- **Sécurité** : Isolation complète des données utilisateur
- **Validation** : Règles métier centralisées et réutilisables
- **Maintenabilité** : Code modulaire et testable
- **Évolutivité** : Architecture extensible pour nouvelles features
- **Consistency** : Patterns uniformes avec autres bounded contexts

### Negatives

- **Complexité initiale** : Plus de fichiers et interfaces à gérer
- **Courbe d'apprentissage** : Équipe doit maîtriser DDD/Clean Architecture
- **Performance** : Validation VO à chaque création/modification

### Risques

- **Migration** : Code existant doit être adapté aux nouvelles interfaces
- **Testing** : Tests unitaires plus complexes avec Result pattern
- **Documentation** : Nécessité de documentation détaillée pour l'équipe

## Alternatives Considered

### Value Objects personnalisés vs partagés

- **Rejeté** : Duplication de code (Email, FullName déjà existants)
- **Choisi** : Réutilisation des VO partagés pour consistency

### Static factory vs External factory

- **Rejeté** : Méthodes statiques dans Aggregate Root = violation SRP
- **Choisi** : Factory externe = séparation des responsabilités

### Stockage global vs utilisateur-spécifique

- **Rejeté** : Sécurité insuffisante, mélange de données
- **Choisi** : Préfixage automatique = isolation garantie

### Exceptions vs Result pattern

- **Rejeté** : Exceptions = couplage fort, difficile à tester
- **Choisi** : Result<T> = programmation fonctionnelle, testable

## Related ADRs

- [ADR 001: Clean Architecture Adoption](./001-clean-architecture-adoption.md)
- [ADR 003: State Management Strategy](./003-state-management-strategy.md)

## Notes

- **Implémentation** : Phase 1 (Domain Layer) terminée
- **Prochaines phases** : Application Layer, Infrastructure Layer
- **Testing** : Tests unitaires pour tous les VO et factory
- **Migration** : Adaptateurs pour code existant en cours de développement
