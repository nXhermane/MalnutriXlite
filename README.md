# Malnutrix - Application de Nutrition Pédiatrique

**Application mobile complète pour la gestion de la nutrition et des soins pédiatriques, développée avec React Native et Expo.**

## 🎯 Vue d'ensemble

Malnutrix est une application mobile complète conçue pour les professionnels de santé spécialisés en nutrition pédiatrique. Elle offre une plateforme unifiée pour l'évaluation nutritionnelle, la gestion des patients, et le suivi des soins nutritionnels, avec une architecture moderne et scalable.

L'application est maintenant entièrement fonctionnelle en version alpha, offrant toutes les fonctionnalités essentielles pour la prise en charge nutritionnelle des patients pédiatriques.

## ✨ Fonctionnalités principales

### 👥 Gestion des patients

- **Nouvelle page "(Next)Patients"** : Interface dédiée avec onglet spécialisé pour la gestion patient
- **Filtrage avancé** : Recherche par date, genre, âge avec recherche floue via Fuse.js
- **CRUD complet** : Ajout, modification, suppression et actions avancées pour les patients
- **Profils patients** : Gestion des données démographiques et médicales
- **Tests d'appétit par patient** : Historique des évaluations d'appétit
- **Sessions de soins** : Organisation temporelle des interventions
- **Données diagnostiques** : Stockage des données d'évaluation par patient

### 🎨 Améliorations UI/UX

- **Toasts améliorés** : Boutons de fermeture pour une meilleure expérience utilisateur
- **Indicateurs de statut** : Affichage visuel des statuts nutritionnels des patients
- **Gestion d'erreurs** : Fonctionnalités de rafraîchissement pour les états d'erreur
- **Interface moderne** : Optimisations visuelles et ergonomiques

### ⚡ Optimisations de performance

- **React-tracked** : Réduction des re-rendus inutiles pour de meilleures performances
- **Nouvelles dépendances** : Intégration de react-tracked et Fuse.js pour optimisations

### 📊 Évaluation nutritionnelle

- **Tests d'appétit** : Évaluation structurée avec calcul automatique des résultats
- **Mesures anthropométriques** : Gestion complète des mesures (poids, taille, périmètre crânien)
- **Références de croissance** : Tableaux et graphiques de croissance selon standards OMS
- **Calculs Z-score** : Interprétation automatique des indicateurs de croissance
- **Normalisation des données** : Validation et normalisation automatique des mesures

### 🏥 Diagnostics nutritionnels

- **Analyse clinique** : Évaluation des signes cliniques et facteurs de risque
- **Interprétation biologique** : Analyse des marqueurs biologiques nutritionnels
- **Génération de diagnostics** : Diagnostics automatiques basés sur règles métier
- **Suivi longitudinal** : Historique des diagnostics et évolution patient

### 📋 Références médicales

- **Signes cliniques** : Base de données des signes cliniques de référence
- **Facteurs de risque** : Gestion des facteurs de risque nutritionnel
- **Références biochimiques** : Valeurs de référence pour analyses biologiques
- **Règles diagnostiques** : Moteur de règles pour génération automatique de diagnostics

### 🔄 Architecture technique

- **Mode hors ligne** : Base de données SQLite locale avec Drizzle ORM
- **Synchronisation** : Architecture prête pour la synchronisation cloud
- **Architecture Clean** : Séparation claire des couches (Core, Application, Infrastructure)
- **Domain-Driven Design** : Modélisation métier avec agrégats et entités

## 🏗️ Architecture technique

### Clean Architecture

L'application suit les principes de Clean Architecture avec une séparation claire des responsabilités :

#### 🏛️ Core (Cœur métier)

- **Domain** : Entités métier, règles de domaine, événements
- **Application** : Use cases, services applicatifs, mappers
- **Ports** : Interfaces pour l'accès aux données et services externes

#### 🔌 Adapter (Adaptateurs)

- **Infrastructure** : Implémentations concrètes (base de données, API, stockage)
- **UI** : Composants d'interface et logique de présentation
- **Services externes** : Intégrations Firebase, notifications, etc.

#### 📱 Presentation (Présentation)

- **React Native/Expo** : Interface utilisateur native
- **Navigation** : Expo Router pour la navigation file-based
- **État** : Gestion hybride Zustand + TanStack Query

### Technologies utilisées

#### Frontend & Mobile

- **React Native 0.81.4** : Framework mobile cross-platform
- **Expo 54.0.13** : Plateforme de développement React Native
- **Expo Router 6.0.12** : Navigation file-based
- **TypeScript 5.9.2** : Typage statique pour la fiabilité

#### UI & Styling

- **Gluestack UI v3** : Bibliothèque de composants accessible
- **NativeWind 4.1.23** : Tailwind CSS pour React Native
- **React Native Reanimated 4.1.1** : Animations fluides
- **Expo Vector Icons** : Icônes cohérentes

#### État & Données

- **Zustand** : Gestion d'état globale légère
- **TanStack Query 5.89.0** : Gestion d'état serveur et cache
- **SQLite + Drizzle ORM 0.44.5** : Base de données locale
- **Redux Persist 6.0.0** : Persistance d'état

#### Services & Intégrations

- **Firebase** : Authentification et stockage cloud
- **Notifee 9.1.8** : Notifications push natives
- **AsyncStorage** : Stockage local persistant

#### Outils de développement

- **ESLint 9.25.0** : Linting et qualité du code
- **Prettier 3.6.2** : Formatage automatique
- **Jest 29.7.0** : Tests unitaires et d'intégration
- **Husky** : Git hooks pour qualité du code

## 🚀 Installation et configuration

### Prérequis

- Node.js 18+
- npm ou yarn
- Expo CLI
- Android Studio (pour développement Android)
- Xcode (pour développement iOS, macOS uniquement)

### Installation

1. **Cloner le repository**

   ```bash
   git clone https://github.com/nXhermane/NutriPed.git
   cd malnutrix
   ```

2. **Installer les dépendances**

   ```bash
   npm install
   ```

3. **Configuration Expo**

   ```bash
   npx expo install --fix
   ```

4. **Prébuild pour le développement**
   ```bash
   npm run dev:setup
   ```

### Scripts disponibles

```bash
# Développement
npm start              # Démarrer le serveur Expo
npm run android        # Lancer sur Android
npm run ios           # Lancer sur iOS
npm run web           # Lancer dans le navigateur

# Base de données
npm run db:generate    # Générer les migrations Drizzle

# Qualité du code
npm run lint          # Vérifier le linting
npm run lint:fix      # Corriger automatiquement
npm run format        # Formatter le code
npm run test          # Exécuter les tests

# Build et déploiement
npm run dev:build     # Build de développement
npm run dev:preview   # Preview sur EAS
```

### Configuration Firebase

1. Créer un projet Firebase
2. Activer Authentication et Firestore
3. Télécharger le fichier de configuration
4. Placer dans `adapter/config/firebase.ts`

## 📁 Structure du projet

```
malnutrix/
├── adapter/           # Couche d'adaptation (infrastructure)
│   ├── config/        # Configuration des services
│   ├── db/           # Schéma et migrations base de données
│   └── services/     # Implémentations des services externes
├── app/              # Couche présentation (Expo Router)
│   ├── (screens)/    # Écrans de l'application
│   └── _layout.tsx   # Layout principal
├── components/       # Composants UI réutilisables
│   ├── custom/       # Composants métier spécifiques
│   └── ui/          # Composants génériques (Gluestack)
├── core/             # Couche métier (Clean Architecture)
│   ├── evaluation/   # Domaine évaluation nutritionnelle
│   │   ├── application/ # Use cases et services applicatifs
│   │   ├── domain/   # Entités, services métier, règles
│   │   └── infrastructure/ # Adaptateurs et repositories
│   ├── shared/       # Éléments partagés (valeurs objets, exceptions)
│   ├── sharedAcl/    # Contrôles d'accès partagés
│   └── units/        # Domaine unités de mesure
├── docs/             # Documentation
│   ├── adr/          # Architecture Decision Records
│   └── user-domain/  # Documentation domaine utilisateur
├── utils/            # Utilitaires partagés
└── tests/            # Tests unitaires et d'intégration
```

## 🗺️ Roadmap

### ✅ Version actuelle (1.0.0)

- Architecture Clean Architecture complète avec Domain-Driven Design
- Base de données SQLite avec Drizzle ORM pour persistance locale
- Interface utilisateur moderne avec Gluestack UI et NativeWind
- Gestion d'état hybride (Zustand + TanStack Query)
- Évaluation nutritionnelle complète avec calculs Z-score et interprétation
- Diagnostics automatiques basés sur règles métier configurables
- Gestion complète des références médicales (anthropométrie, clinique, biologique)
- Tests d'appétit avec historique par patient
- Architecture prête pour synchronisation cloud (Firebase)
- Mode hors ligne fonctionnel avec base de données locale

### 🔄 Évolutions futures

- Synchronisation multi-appareils avec Firebase
- Export de rapports PDF et analytics
- Interface administrateur pour gestion des références
- Optimisations de performance et cache
- Tests d'intégration complets
- Certification médicale et conformité réglementaire
- Support multi-langues et déploiement sur stores

## 📚 Documentation

### Architecture et décisions

- **[ADR 001](docs/adr/001-clean-architecture-adoption.md)** : Adoption Clean Architecture
- **[ADR 002](docs/adr/002-database-technology-selection.md)** : Choix technologique base de données
- **[ADR 003](docs/adr/003-state-management-strategy.md)** : Stratégie gestion d'état
- **[ADR 004](docs/adr/004-ui-framework-selection.md)** : Sélection framework UI

### Guides utilisateur

- **[Domaine utilisateur](docs/user-domain/)** : Documentation fonctionnelle détaillée
- **[API Reference](docs/user-domain/api-reference.md)** : Référence des interfaces applicatives
- **[Changelog](CHANGELOG.md)** : Historique complet des versions

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

### Standards de développement

- **TypeScript strict** : Typage obligatoire
- **Tests unitaires** : Couverture minimale 80%
- **Linting** : ESLint + Prettier
- **Commits conventionnels** : Format standardisé

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🙏 Remerciements

- **Clean Architecture** par Robert C. Martin
- **React Native** et **Expo** pour la plateforme de développement
- **Gluestack** pour la bibliothèque UI
- **Open source community** pour les outils et bibliothèques

---

**Malnutrix** - Soins nutritionnels pédiatriques, simplifiés.
