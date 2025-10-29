# ADR 007: Auto Documentation Update System

## Status

Accepted

## Context

Le projet MalNutrix évolue rapidement avec de nombreuses fonctionnalités et changements architecturaux. La documentation doit être maintenue à jour pour refléter ces évolutions, mais le processus manuel de mise à jour est chronophage et sujet aux erreurs. Il existe un risque que la documentation devienne obsolète, ce qui peut entraîner des difficultés pour les nouveaux développeurs, les mainteneurs et les utilisateurs.

Les problèmes identifiés incluent :

- Documentation souvent incomplète ou obsolète
- Effort manuel important pour maintenir la cohérence
- Risque d'oublis lors de changements majeurs
- Impact négatif sur l'adoption et la maintenance du projet

## Decision

Nous adoptons un système automatisé de mise à jour de la documentation appelé "auto_doc_update" qui :

1. **Détecte automatiquement les changements importants** selon des critères prédéfinis (nouvelles fonctionnalités, changements d'architecture, corrections critiques, ajouts de dépendances)

2. **Met à jour automatiquement les fichiers de documentation** suivants :
   - `README.md` : Section fonctionnalités
   - `CHANGELOG.md` : Historique des changements
   - `docs/adr/` : Nouveaux Architecture Decision Records

3. **Utilise un format structuré** pour toutes les mises à jour avec contexte, changement, impact, fichiers modifiés et tests

4. **Peut être déclenché automatiquement** lors de commits majeurs ou manuellement via différentes interfaces (commandes slash, tags de commit, interface de review)

## Consequences

### Positive

- **Maintenance automatique** : Réduction significative du temps consacré à la documentation
- **Cohérence garantie** : Documentation toujours à jour avec le code
- **Qualité améliorée** : Format structuré et standardisé pour toutes les mises à jour
- **Adoption facilitée** : Nouveaux développeurs peuvent rapidement comprendre l'évolution du projet
- **Traçabilité** : Historique complet des décisions et changements architecturaux

### Negative

- **Complexité initiale** : Nécessite la mise en place du système de détection automatique
- **Dépendance technique** : Le système repose sur des règles de détection qui peuvent nécessiter ajustements
- **Formation requise** : L'équipe doit apprendre à utiliser le système et ses déclencheurs
- **Maintenance du système** : Le système auto_doc_update lui-même nécessite maintenance

### Risks

- **Faux positifs** : Risque de déclenchement inutile pour des changements mineurs
- **Faux négatifs** : Risque de manquer des changements importants
- **Qualité du contenu généré** : Le contenu automatique peut manquer de nuance contextuelle

## Alternatives Considered

### Alternative 1: Documentation entièrement manuelle

- **Avantages** : Contrôle total sur le contenu, possibilité d'ajouter du contexte
- **Inconvénients** : Chronophage, sujet aux oublis, documentation souvent obsolète
- **Rejet** : Ne résout pas le problème principal de maintenance

### Alternative 2: Outils externes (ex: auto-génération JSDoc)

- **Avantages** : Automatisation partielle, génération technique fiable
- **Inconvénients** : Limité aux aspects techniques, ne couvre pas les décisions architecturales
- **Rejet** : Trop limité pour nos besoins de documentation complète

### Alternative 3: Revue systématique lors des PR

- **Avantages** : Contrôle qualité, intégration dans le workflow existant
- **Inconvénients** : Dépend de la discipline de l'équipe, peut être contourné
- **Rejet** : Ne garantit pas la mise à jour systématique

## Related ADRs

- [ADR 001](001-clean-architecture-adoption.md) : Adoption Clean Architecture - nécessite documentation des changements architecturaux
- [ADR 002](002-database-technology-selection.md) : Choix technologique base de données - impacte la documentation des dépendances
- [ADR 003](003-state-management-strategy.md) : Stratégie gestion d'état - changements nécessitant documentation

## Notes

- Le système sera implémenté de manière incrémentale, en commençant par les déclencheurs manuels
- Des seuils de détection configurables permettront d'ajuster la sensibilité du système
- L'équipe sera formée sur l'utilisation du système lors de la phase de déploiement
- Des métriques de qualité seront mises en place pour mesurer l'efficacité du système
