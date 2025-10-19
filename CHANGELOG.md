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
