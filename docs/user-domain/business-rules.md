# User Domain - Règles Métier

## 📋 Vue d'ensemble

Ce document détaille toutes les règles métier qui régissent le domaine User. Ces règles assurent la cohérence, la validité et la sécurité des données utilisateur.

## 🔐 Règles de validation

### Email

**Contexte** : Validation des adresses email pour l'authentification Google OAuth et communication.

#### Règles

1. **Format RFC 5322** : L'email doit respecter le format standard
   - Regex: `/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/`
   - Exemples valides: `user@domain.com`, `user.name+tag@sub.domain.org`
   - Exemples invalides: `user@`, `@domain.com`, `user@domain`

2. **Validation Google OAuth** : L'email doit être vérifié par Google
   - Pas de création manuelle d'utilisateurs
   - Uniquement via authentification Google réussie

3. **Immuabilité** : L'email ne peut pas être modifié après création
   - Lié au compte Google OAuth
   - Changement nécessite nouvelle authentification

#### Messages d'erreur

- `"The email must be in a valid format."`
- `"Invalid Google OAuth token"`

### FullName (Nom complet)

**Contexte** : Validation des noms d'utilisateurs pour l'affichage et l'identification.

#### Règles

1. **Non vide** : Le nom ne peut pas être vide ou ne contenir que des espaces
   - Minimum 1 caractère non-espace
   - Trim automatique des espaces

2. **Longueur maximale** : Limite à 100 caractères
   - Prévention des abus
   - Cohérence d'affichage

3. **Caractères autorisés** : Lettres, espaces, tirets, apostrophes
   - Regex: `/^[a-zA-Z\s\-']+$/`
   - Exclusion des chiffres et caractères spéciaux

#### Messages d'erreur

- `"The name must not be empty."`
- `"Name must not exceed 100 characters"`
- `"Name contains invalid characters"`

### Specialty (Spécialité médicale)

**Contexte** : Classification des professionnels de santé pour la logique métier.

#### Règles

1. **Valeurs énumérées** : Seulement les spécialités prédéfinies

   ```typescript
   enum SpecialtyType {
     PEDIATRIE = 'Pédiatrie',
     NUTRITION = 'Nutrition',
     ENDOCRINOLOGIE = 'Endocrinologie',
     GASTROENTEROLOGIE = 'Gastroentérologie',
     AUTRE = 'Autre',
   }
   ```

2. **Obligatoire pour profils** : Si un UserProfile existe, specialty est requis

#### Messages d'erreur

- `"Invalid specialty value"`

### UserProfile (Profil utilisateur)

**Contexte** : Informations professionnelles médicales.

#### Règles

1. **Institution** : ≤ 100 caractères si présent
2. **License Number** : ≤ 50 caractères si présent
3. **Certifications** :
   - Maximum 10 certifications
   - Chaque certification ≤ 100 caractères
   - Pas de doublons
4. **Bio** : ≤ 500 caractères si présent
5. **Years of Experience** : ≥ 0 si présent

#### Messages d'erreur

- `"Institution name must not exceed 100 characters"`
- `"License number must not exceed 50 characters"`
- `"Maximum 10 certifications allowed"`
- `"Certification must not exceed 100 characters"`
- `"Bio must not exceed 500 characters"`

### UserPreferences (Préférences)

**Contexte** : Configuration de l'interface utilisateur.

#### Règles

1. **Language** : Valeurs de l'enum `LanguageType`
   - `'en'`, `'fr'`, `'es'`, `'de'`, `'it'`, `'pt'`

2. **Theme** : Valeurs de l'enum `ThemeType`
   - `'light'`, `'dark'`, `'system'`

3. **Units** : Structure JSON validée
   ```typescript
   interface UnitPreferences {
     weight: 'kg' | 'lbs';
     height: 'cm' | 'in';
     temperature: 'celsius' | 'fahrenheit';
   }
   ```

#### Messages d'erreur

- `"Invalid language code"`
- `"Invalid theme value"`

## 🔄 Règles de transition d'état

### États de l'utilisateur

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated
    Unauthenticated --> Authenticated: Google OAuth success
    Authenticated --> ProfileComplete: Profile created/updated
    ProfileComplete --> FullyConfigured: Preferences set
    FullyConfigured --> Authenticated
    Authenticated --> Unauthenticated: Logout
    Unauthenticated --> [*]: Account deleted
```

### Transitions autorisées

#### Création d'utilisateur

1. **Pré-conditions** :
   - Google OAuth token valide
   - Email non déjà utilisé
   - Nom non vide

2. **Post-conditions** :
   - User créé avec ID unique
   - Email et nom validés
   - Préférences par défaut créées
   - `lastLoginAt` = `createdAt`

#### Mise à jour du profil

1. **Pré-conditions** :
   - Utilisateur authentifié
   - Données valides selon règles métier

2. **Post-conditions** :
   - Profil mis à jour
   - Invariants préservés
   - Domain events déclenchés

#### Changement de préférences

1. **Pré-conditions** :
   - Utilisateur authentifié
   - Valeurs enum valides

2. **Post-conditions** :
   - Préférences mises à jour
   - Interface adaptée automatiquement

## 🔗 Règles d'intégrité référentielle

### Relations entre entités

1. **User → UserProfile** : 1:0..1
   - Un utilisateur peut avoir au plus un profil
   - Suppression du profil possible

2. **User → UserPreferences** : 1:1
   - Un utilisateur a toujours des préférences
   - Valeurs par défaut si non spécifiées

3. **UserProfile → Specialty** : 1:1
   - Un profil a toujours une spécialité
   - Spécialité immutable une fois définie

### Contraintes de cohérence

1. **Email unique globale** : Aucun autre utilisateur ne peut avoir le même email
2. **Google ID unique** : Un Google ID = un utilisateur
3. **Temporal coherence** : `lastLoginAt` toujours ≤ `now()`

## 🎯 Règles métier fonctionnelles

### Authentification

1. **Session management** :
   - Token JWT valide requis
   - Expiration automatique après 24h
   - Refresh token pour prolongation

2. **Multi-device** :
   - Même utilisateur sur plusieurs appareils
   - Synchronisation des préférences
   - Déconnexion globale possible

### Stockage local

1. **Isolation par utilisateur** :
   - Préfixage automatique: `user_${userId}_`
   - Nettoyage à la déconnexion
   - Migration lors de changement d'utilisateur

2. **Persistence rules** :
   - Préférences toujours sauvegardées
   - Cache d'authentification temporaire
   - Données sensibles chiffrées

### Notifications

1. **Consentement** :
   - Opt-in par défaut
   - Catégories configurables
   - Respect RGPD

2. **Types de notifications** :
   - Mise à jour patient
   - Rappels médicaux
   - Alertes sécurité

## 🚫 Règles d'interdiction

### Actions non autorisées

1. **Modification d'email** : Interdit (lié à Google OAuth)
2. **Suppression de préférences** : Interdit (toujours des valeurs par défaut)
3. **Modification de Google ID** : Interdit (identifiant externe)
4. **Certifications en doublon** : Interdit dans un profil

### Contraintes temporelles

1. **lastLoginAt** : Ne peut être dans le futur
2. **Years of Experience** : Ne peut être négatif
3. **Created timestamps** : Immuables après création

## 📊 Règles de performance

### Limites de volumétrie

1. **Certifications** : Max 10 par profil (performance UI)
2. **Bio length** : Max 500 caractères (affichage)
3. **Institution name** : Max 100 caractères (recherche)

### Optimisations

1. **Lazy loading** : Profil chargé à la demande
2. **Caching** : Préférences en cache local
3. **Indexing** : Email et Google ID indexés en base

## 🧪 Règles de test

### Scénarios de test obligatoires

1. **Email validation** : Tous formats valides/invalides
2. **Name validation** : Edge cases (empty, too long, special chars)
3. **Specialty enum** : Toutes valeurs couvertes
4. **Preferences defaults** : Valeurs par défaut correctes

### Tests d'intégration

1. **Factory creation** : Success/failure paths
2. **Repository operations** : CRUD complet
3. **Storage isolation** : Multi-user scenarios

## 📈 Évolutivité

### Extensions futures

1. **Rôles utilisateur** : Admin, Doctor, Nurse, etc.
2. **Permissions** : RBAC (Role-Based Access Control)
3. **Multi-tenancy** : Support d'organisations
4. **Audit trail** : Historique des modifications
5. **Synchronisation Google Drive** : Sauvegarde et restauration cross-device
   - **Backup automatique** : Profils, préférences, données médicales
   - **Restauration** : Import depuis Google Drive après reconnexion
   - **Multi-device** : Même environnement sur plusieurs appareils
   - **Résolution conflits** : Last-write-wins, merge intelligent
   - **Sécurité** : Chiffrement, isolation, audit trail

### Règles d'extension

1. **Backward compatibility** : Nouvelles règles optionnelles
2. **Migration paths** : Scripts pour données existantes
3. **Feature flags** : Activation progressive des nouvelles règles
