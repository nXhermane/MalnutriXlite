# MalNutrix Lite - Application de Nutrition Pédiatrique

## Description

MalNutrix Lite est une application mobile dédiée à l'évaluation nutritionnelle pédiatrique, conçue pour aider les professionnels de santé à diagnostiquer, surveiller et gérer efficacement les troubles nutritionnels chez les enfants. L'application combine des outils de diagnostic, des courbes de croissance, des calculs de dosage et des références cliniques dans une interface conviviale.

## Fonctionnalités Principales

### 📊 Évaluation Nutritionnelle Complète
- Diagnostic nutritionnel complet basé sur des critères anthropométriques, cliniques et biologiques
- Analyse des indicateurs de croissance (poids, taille, IMC, périmètre crânien)
- Identification des malnutritions aiguës et chroniques
- Détection de la dénutrition, de la surpoids et de l'obésité

### 📈 Courbes de Croissance
- Suivi de la croissance pédiatrique avec des courbes de croissance standardisées
- Visualisation interactive des données de croissance
- Références basées sur les standards de l'Organisation Mondiale de la Santé (OMS)
- Identification des tendances et déviations par rapport à la normale

### 🧪 Tests d'Appétit
- Évaluation objective de l'appétit des enfants
- Adapté aux situations cliniques et de suivi ambulatoire
- Prise en charge différentielle selon le type d'aliment (pot ou sachet)

### 🔢 Calculs de Dosage
- Calcul des doses de laits thérapeutiques pour la malnutrition
- Calcul des doses de médicaments pédiatriques
- Adaptation aux poids corporels spécifiques des enfants
- Outils de dosage personnalisés selon les protocoles cliniques

### 📚 Protocoles et Guides
- Accès aux protocoles de traitement standardisés
- Guides de référence pour la prise en charge de la malnutrition
- Recommandations basées sur les meilleures pratiques médicales

### 📋 Tables de Référence
- Accès aux tables de croissance et valeurs de référence
- Données anthropométriques standardisées
- Références pour tous les indicateurs de croissance

## Public Cible

### Pour les Nutritionnistes et Pédiatres:
- Outils de diagnostic précis et standardisés
- Suivi longitudinal de la croissance
- Intégration des données cliniques, biologiques et anthropométriques
- Exportation des résultats pour la documentation médicale

### Pour les Autres Professionnels de Santé:
- Interface intuitive pour une prise en main rapide
- Guidage pas à pas pour les évaluations nutritionnelles
- Références automatiques pour l'interprétation des résultats
- Accès aux protocoles de traitement

## Installation

### Prérequis
- Node.js (version 18 ou supérieure)
- npm ou yarn
- Expo CLI (optionnel)
- Android Studio ou Xcode (pour le développement natif)

### Installation

1. Clonez le dépôt:
```bash
git clone https://github.com/votre-organisation/MalNutrix_lite.git
cd MalNutrix_lite
```

2. Installez les dépendances:
```bash
npm install
# ou
yarn install
```

3. Configurez les variables d'environnement (si nécessaire):
```bash
cp .env.example .env
```

4. Démarrez l'application en mode développement:
```bash
npx expo start
# ou
npm start
```

## Utilisation

### Démarrage Rapide
1. Ouvrez l'application
2. Suivez le processus d'initialisation
3. Accédez aux différents outils via l'écran principal

### Évaluation Nutritionnelle
1. Sélectionnez "Évaluation" dans le menu principal
2. Saisissez les données anthropométriques (poids, taille, âge, sexe)
3. Ajoutez les données cliniques et biologiques si disponibles
4. Obtenez un diagnostic complet avec recommandations

### Courbes de Croissance
1. Accédez à l'onglet "Courbes"
2. Sélectionnez le type de courbe souhaitée (poids/âge, taille/âge, etc.)
3. Ajoutez les mesures de croissance
4. Visualisez l'évolution sur la courbe de référence

### Calculs de Dosage
1. Naviguez vers "Calculs"
2. Choisissez le type de calcul (laits ou médicaments)
3. Saisissez le poids corporel de l'enfant
4. Obtenez la dose recommandée en temps réel

## Architecture Technique

L'application est construite avec les technologies suivantes:

- **React Native** avec **Expo** pour le développement mobile multiplateforme
- **TypeScript** pour une meilleure sécurité de type
- **Expo Router** pour la navigation
- **Tailwind CSS** avec **NativeWind** pour le style
- **Drizzle ORM** avec SQLite pour la persistance des données
- **Redux Toolkit** pour la gestion d'état
- **React Query** pour la gestion des données serveur

## Contribuer

Les contributions sont les bienvenues ! Pour contribuer:

1. Forkez le projet
2. Créez une branche pour votre fonctionnalité (`git checkout -b feature/Fonctionnalite`)
3. Commitez vos modifications (`git commit -m 'Ajouter une fonctionnalité'`)
4. Poussez sur la branche (`git push origin feature/Fonctionnalite`)
5. Ouvrez une Pull Request

## Licence

Ce projet est sous licence [à spécifier].

## Support

Pour des questions techniques ou pour signaler des bugs, veuillez ouvrir un ticket dans la section "Issues" du dépôt GitHub.

## Remerciements

Cette application est conçue pour soutenir les professionnels de santé dans la lutte contre la malnutrition pédiatrique. Elle s'appuie sur les standards de l'OMS et les meilleures pratiques cliniques.