# Instruction Personnalisée : auto_doc_update

## Vue d'ensemble

L'instruction `auto_doc_update` permet de mettre automatiquement à jour la documentation lors de changements importants dans le projet MalNutrix. Cette instruction s'applique automatiquement lors de commits majeurs et peut être déclenchée manuellement lors des reviews de code.

## Détection des changements importants

### Critères de détection automatique

L'instruction détecte automatiquement les changements suivants :

#### Nouvelles fonctionnalités majeures

- Ajout de nouveaux modules ou composants principaux
- Implémentation de nouvelles capacités métier (diagnostics, calculs, etc.)
- Nouveaux outils d'évaluation nutritionnelle
- Extensions de l'architecture Clean Architecture

#### Changements d'architecture

- Modifications de la structure Clean Architecture (Core/Application/Infrastructure)
- Changements dans les patterns DDD (Domain-Driven Design)
- Réorganisations majeures des couches applicatives
- Modifications des ports et adaptateurs

#### Corrections de bugs critiques

- Corrections affectant la sécurité des données patient
- Bugs impactant les calculs médicaux (Z-score, diagnostics)
- Erreurs dans les références médicales
- Problèmes de persistance des données

#### Ajouts de dépendances majeures

- Nouvelles bibliothèques externes critiques
- Changements de versions majeures de dépendances
- Ajouts de services cloud (Firebase, etc.)
- Modifications de la base de données

## Fichiers de documentation à mettre à jour

### README.md

**Section fonctionnalités** : Mise à jour automatique de la liste des fonctionnalités

- Ajout des nouvelles capacités détectées
- Mise à jour des descriptions techniques
- Réorganisation selon l'importance

### CHANGELOG.md

**Historique des changements** : Entrées structurées pour chaque changement majeur

- Format : `[Date] - [Type] : [Description]`
- Types : `Added`, `Changed`, `Fixed`, `Security`
- Impact technique et métier

### docs/adr/ (Architecture Decision Records)

**Décisions architecturales** : Création automatique de nouveaux ADR

- Format standardisé selon le template existant
- Documentation des choix techniques majeurs
- Justification et conséquences des décisions

### Autres fichiers de documentation

- `docs/user-domain/` : Mise à jour des spécifications fonctionnelles
- `docs/api-reference.md` : Documentation des nouvelles API
- `docs/technical-spec.md` : Spécifications techniques mises à jour

## Format des mises à jour

### Structure des entrées

Chaque mise à jour suit ce format structuré :

```
[YYYY-MM-DD] - [TYPE] : [Titre du changement]

**Contexte :**
[Description du problème ou besoin identifié]

**Changement :**
[Description technique détaillée du changement]

**Impact :**
[Conséquences sur le système, utilisateurs, performances]

**Fichiers modifiés :**
- [Liste des fichiers impactés]
- [Nature des modifications]

**Tests :**
[Tests unitaires, d'intégration ajoutés ou modifiés]
```

### Niveaux de détail

- **Développeurs** : Détails techniques complets, code impacté, tests
- **Utilisateurs** : Description fonctionnelle, nouveaux usages possibles
- **Architectes** : Implications sur l'architecture, décisions prises

## Déclenchement

L'instruction `auto_doc_update` peut être déclenchée de manière automatique ou manuelle, offrant une grande flexibilité d'utilisation selon les besoins du projet.

### Déclenchement automatique lors de commits majeurs

L'instruction s'active automatiquement sur :

- Commits avec mots-clés : `feat:`, `refactor:`, `fix:`, `security:`
- Changements dans les fichiers critiques : `core/`, `adapter/`, `docs/adr/`
- Modifications de plus de 500 lignes
- Ajouts de nouvelles dépendances

### Déclenchement manuel

L'instruction peut être déclenchée manuellement de plusieurs manières simples et accessibles :

#### Commande slash simple

- Utilisez `/auto_doc_update` dans n'importe quel commentaire ou message pour déclencher la mise à jour automatique de la documentation

#### Tag dans les messages de commit

- Ajoutez `[AUTO_DOC]` dans le message de commit pour déclencher la mise à jour lors du commit

#### Interface de review Kilo Code

- Lors des reviews de code, utilisez l'interface dédiée de Kilo Code pour déclencher manuellement la mise à jour

#### Déclenchement explicite via conversation

- Dans toute conversation ou discussion, mentionnez explicitement "auto_doc_update" ou utilisez la commande appropriée pour activer l'instruction

### Utilisation sans commits automatiques

L'instruction peut être utilisée indépendamment des commits automatiques via Kilo Code. Elle reste pleinement fonctionnelle même si les déclencheurs automatiques sont désactivés, permettant une utilisation manuelle complète à tout moment du développement.

## Processus de mise à jour

### 1. Analyse des changements

- Scan automatique des fichiers modifiés
- Classification selon les critères définis
- Évaluation de l'impact (mineur/majeur/critique)

### 2. Génération du contenu

- Extraction automatique des informations pertinentes
- Formatage selon les templates définis
- Validation de la cohérence des informations

### 3. Mise à jour des fichiers

- Application des modifications dans l'ordre défini
- Préservation de l'historique existant
- Création de sauvegardes automatiques

### 4. Validation

- Vérification de la syntaxe Markdown
- Contrôle de cohérence avec la documentation existante
- Tests de lisibilité et compréhension

## Configuration

### Paramètres par défaut

```json
{
  "auto_detection_threshold": "medium",
  "files_to_update": ["README.md", "CHANGELOG.md", "docs/adr/"],
  "commit_keywords": ["feat:", "refactor:", "fix:", "security:"],
  "min_lines_changed": 100
}
```

### Personnalisation

- Ajustement des seuils de détection
- Ajout de fichiers de documentation personnalisés
- Modification des formats de sortie
- Configuration des déclencheurs

## Exemples d'utilisation

### Exemple 1 : Nouvelle fonctionnalité majeure

```
2025-01-15 - Added : Implémentation du diagnostic nutritionnel automatique

**Contexte :**
Besoin d'automatiser les diagnostics nutritionnels pour réduire les erreurs humaines.

**Changement :**
- Ajout du moteur de règles dans core/evaluation/domain/
- Implémentation des use cases dans application/useCases/
- Interface utilisateur dans components/DiagnosticTools/

**Impact :**
- Réduction de 40% du temps de diagnostic
- Amélioration de la précision des diagnostics
- Nouvelles capacités pour les professionnels de santé

**Fichiers modifiés :**
- core/evaluation/domain/services/DiagnosticEngine.ts (nouveau)
- core/evaluation/application/useCases/diagnostic/ (nouveau dossier)
- components/DiagnosticTools/ (nouveaux composants)
```

### Exemple 2 : Changement d'architecture

```
2025-01-20 - Changed : Migration vers Clean Architecture complète

**Contexte :**
Architecture legacy devenue difficile à maintenir.

**Changement :**
- Réorganisation complète en couches Core/Application/Infrastructure
- Implémentation des ports et adaptateurs
- Séparation claire des responsabilités

**Impact :**
- Meilleure testabilité du code
- Évolutivité améliorée
- Réduction de la dette technique

**Fichiers modifiés :**
- core/ : réorganisation complète
- adapter/ : nouveaux adaptateurs
- app/ : logique présentation isolée
```

## Bonnes pratiques

### Rédaction

- Utiliser un langage technique précis
- Inclure des exemples concrets
- Respecter la structure définie
- Maintenir la cohérence avec la documentation existante

### Maintenance

- Revue régulière des seuils de détection
- Mise à jour des templates selon les besoins
- Validation des mises à jour générées
- Formation de l'équipe sur l'utilisation

### Qualité

- Tests automatisés des mises à jour
- Validation par les pairs
- Contrôle de la lisibilité
- Respect des standards de documentation

## Limitations et considérations

### Limitations techniques

- Détection basée sur l'analyse de code (pas de compréhension sémantique complète)
- Nécessite une structure de projet cohérente
- Dépend de la qualité des commit messages

### Considérations métier

- Impact sur les workflows de développement
- Formation nécessaire pour l'équipe
- Coordination avec les processus de review existants

### Évolutions futures

- Intégration avec les outils de CI/CD
- Analyse sémantique avancée des changements
- Génération automatique de diagrammes
- Support multi-langues pour la documentation
