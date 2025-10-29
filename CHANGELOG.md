# Changelog

All notable changes to MalNutrix will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Memory Bank documentation system for project knowledge management
- ADR (Architecture Decision Records) for major technical decisions
- Clean Architecture implementation with adapter/core/presentation layers
- SQLite database with Drizzle ORM for offline-first data management
- Hybrid state management with Zustand and TanStack Query
- Gluestack UI component library with NativeWind styling
- Expo Router for file-based navigation
- EAS Build configuration for CI/CD
- TypeScript strict configuration for type safety
- ESLint configuration for code quality
- Provider hierarchy for dependency injection and app initialization
- Auto documentation update system (auto_doc_update) for automated documentation maintenance

[2025-10-20] - Added : Implémentation de la gestion complète des patients

**Contexte :**
Besoin de gérer efficacement les données des patients dans l'application nutritionnelle pour assurer un suivi médical approprié.

**Changement :**

- Développement de modules complets pour la gestion des patients (CRUD : création, lecture, mise à jour, suppression)
- Implémentation de la validation des données patient selon les normes médicales
- Ajout de la persistance des données patient avec SQLite et Drizzle ORM
- Création d'interfaces utilisateur pour la gestion des patients

**Impact :**

- Amélioration significative de la gestion des données patient
- Meilleure expérience utilisateur pour les professionnels de santé
- Réduction des erreurs dans la saisie des données médicales

**Fichiers modifiés :**

- components/pages/patient_detail/ : nouveaux composants pour les détails patient
- core/patient/ : logique métier pour la gestion des patients
- adapter/patient/ : adaptateurs pour la persistance des données
- app/(tabs)/patients/ : nouvelles routes pour la navigation patient

**Tests :**

- Tests unitaires pour la validation des données patient
- Tests d'intégration pour les opérations CRUD
- Tests UI pour les composants de gestion patient

[2025-10-20] - Added : Améliorations de l'interface utilisateur pour les toasts et diagnostics

**Contexte :**
Nécessité d'une meilleure rétroaction visuelle et d'interfaces plus intuitives pour les diagnostics nutritionnels.

**Changement :**

- Développement de composants toast personnalisés pour les notifications utilisateur
- Amélioration des interfaces de diagnostic avec de nouveaux composants visuels
- Optimisation de l'expérience utilisateur dans les outils de diagnostic
- Ajout d'animations et de transitions fluides

**Impact :**

- Amélioration de l'expérience utilisateur globale
- Notifications plus claires et informatives
- Interfaces de diagnostic plus intuitives et efficaces

**Fichiers modifiés :**

- components/custom/ErrorToast.tsx : composant toast d'erreur
- components/custom/SuccessToast.tsx : composant toast de succès
- components/custom/InfoToast.tsx : composant toast d'information
- components/pages/tools/DiagnosticTools/ : améliorations des composants de diagnostic

**Tests :**

- Tests d'intégration pour les composants toast
- Tests UI pour les nouvelles interfaces de diagnostic
- Tests d'accessibilité pour les composants améliorés

[2025-10-20] - Changed : Optimisation des performances avec react-tracked

**Contexte :**
Problèmes de performance identifiés dans la gestion d'état complexe de l'application, impactant l'expérience utilisateur.

**Changement :**

- Intégration de react-tracked pour une gestion d'état plus efficace et optimisée
- Refactorisation des hooks d'état pour utiliser react-tracked
- Optimisation des re-rendus et de la consommation mémoire
- Amélioration de la réactivité de l'interface utilisateur

**Impact :**

- Amélioration significative des performances de l'application
- Réduction de la latence dans les interactions utilisateur
- Meilleure gestion des ressources mémoire

**Fichiers modifiés :**

- app/\_layout.tsx : intégration de react-tracked dans la hiérarchie des providers
- core/state/ : refactorisation des gestionnaires d'état
- components/ : optimisation des composants utilisant l'état global

**Tests :**

- Tests de performance pour mesurer les améliorations
- Tests d'intégration pour valider le fonctionnement avec react-tracked
- Tests de régression pour s'assurer de l'absence de bugs

[2025-10-20] - docs : Extension de la documentation avec le système auto_doc_update

**Contexte :**
Besoin de maintenir une documentation technique et fonctionnelle à jour de manière automatique pour réduire la dette documentaire.

**Changement :**

- Mise en place du système auto_doc_update pour la génération automatique de documentation
- Création de règles et de templates pour les mises à jour documentaires
- Extension de la documentation dans docs/ avec de nouveaux ADR et spécifications
- Automatisation des mises à jour du CHANGELOG.md et README.md

**Impact :**

- Documentation toujours synchronisée avec le code
- Réduction significative du temps de maintenance documentaire
- Amélioration de la qualité et de la cohérence de la documentation

**Fichiers modifiés :**

- .kilocode/rules/auto_doc_update.md : règles du système auto_doc_update
- docs/adr/007-auto-doc-update-system.md : ADR pour le système
- docs/user-domain/ : extensions des spécifications fonctionnelles
- CHANGELOG.md : mises à jour automatiques des entrées

**Tests :**

- Validation de la génération automatique des documents
- Tests de cohérence entre code et documentation
- Vérification de la syntaxe Markdown générée

[2025-10-20] - Added : Ajout de nouvelles dépendances : react-tracked et Fuse.js

**Contexte :**
Besoin d'outils spécialisés pour l'optimisation de la gestion d'état et l'implémentation de fonctionnalités de recherche avancées.

**Changement :**

- Installation et intégration de react-tracked pour la gestion d'état optimisée
- Ajout de Fuse.js pour les fonctionnalités de recherche floue et intelligente
- Configuration des dépendances dans le système de build
- Mise à jour des scripts de développement et de production

**Impact :**

- Amélioration des performances de gestion d'état
- Nouvelles capacités de recherche pour une meilleure expérience utilisateur
- Extension des fonctionnalités de l'application

**Fichiers modifiés :**

- package.json : ajout des nouvelles dépendances
- app.json : configuration pour les nouvelles bibliothèques
- metro.config.js : optimisation du bundler pour les nouvelles dépendances

**Tests :**

- Tests d'intégration pour valider le fonctionnement des nouvelles dépendances
- Tests de performance pour mesurer l'impact sur le bundle
- Tests de compatibilité avec l'écosystème existant

### Changed

- Complete architectural rewrite from legacy system
- Migration to modern React Native and Expo stack
- Database migration from previous system to SQLite + Drizzle
- State management consolidation and modernization

### Technical Improvements

- Clean Architecture adoption (ADR 001)
- Database technology selection: SQLite + Drizzle ORM (ADR 002)
- State management strategy: Zustand + TanStack Query (ADR 003)
- UI framework selection: Gluestack UI + NativeWind (ADR 004)

## [1.0.0-alpha.1] - 2025-09-21

### Added

- Initial project setup with Expo and React Native
- Basic project structure and configuration
- Package.json with core dependencies
- TypeScript configuration
- ESLint configuration
- Basic app layout and navigation structure
- Database schema definition
- Core provider system implementation

### Infrastructure

- Expo Router setup
- Metro bundler configuration
- Asset management system
- Development and production build scripts

## [1.0.0-alpha.0] - 2025-09-01

### Added

- Project initialization
- Repository setup
- Initial documentation
- Development environment configuration

---

## Types of changes

- `Added` for new features
- `Changed` for changes in existing functionality
- `Deprecated` for soon-to-be removed features
- `Removed` for now removed features
- `Fixed` for any bug fixes
- `Security` for vulnerability fixes

## Versioning

This project uses [Semantic Versioning](https://semver.org/). For versions available, see the [tags on this repository](https://github.com/nXhermane/NutriPed/tags).

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## Acknowledgments

- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) by Robert C. Martin
- [Expo](https://expo.dev/) for the React Native development platform
- [Gluestack](https://gluestack.io/) for the UI component library
- All contributors and the open-source community
