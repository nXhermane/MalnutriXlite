# ADR 009: Intégration de Fuse.js pour les fonctionnalités de recherche avancée

## Title

Intégration de Fuse.js pour améliorer les capacités de recherche dans l'application

## Status

Accepted

## Context

L'application MalNutrix nécessite des fonctionnalités de recherche avancées pour permettre aux professionnels de santé de trouver rapidement des informations pertinentes dans les données patient, les références médicales et les outils de diagnostic. La recherche native JavaScript était limitée et ne supportait pas la recherche floue, les correspondances partielles ou le scoring de pertinence, impactant l'efficacité des workflows médicaux.

## Decision

Nous adoptons Fuse.js comme bibliothèque de recherche spécialisée pour implémenter des fonctionnalités de recherche floue et intelligente. Cette décision inclut :

- Intégration de Fuse.js pour la recherche dans les données patient et médicales
- Configuration des options de recherche (seuils de pertinence, poids des champs, etc.)
- Implémentation d'interfaces utilisateur pour les résultats de recherche enrichis
- Optimisation des performances pour les grands ensembles de données

## Consequences

### Positive

- Amélioration significative de l'expérience de recherche pour les utilisateurs
- Support de la recherche floue tolérante aux fautes de frappe
- Scoring intelligent des résultats basé sur la pertinence
- Recherche multi-champs avec pondération configurable
- Performance optimisée même sur de gros volumes de données

### Negative

- Dépendance supplémentaire dans l'écosystème de l'application
- Complexité accrue dans la gestion des index de recherche
- Nécessité de maintenir des index de recherche à jour
- Courbe d'apprentissage pour l'équipe de développement

## Alternatives Considered

- **Algorithme de recherche personnalisé**: Écarté en raison de la complexité de développement et de maintenance
- **Recherche côté serveur**: Écarté car l'application doit fonctionner en mode hors ligne
- **Intégration avec SQLite FTS**: Écarté en raison des limitations de la recherche floue et du scoring
- **Pas de recherche avancée**: Écarté car essentiel pour l'efficacité des workflows médicaux

## Related ADRs

- [ADR 002: Database Technology Selection](002-database-technology-selection.md) - Choix technologique de base de données impactant le stockage des données recherchées
- [ADR 001: Clean Architecture Adoption](001-clean-architecture-adoption.md) - Architecture influençant l'intégration des services de recherche

## Notes

Fuse.js a été choisi pour sa légèreté, ses performances et sa spécialisation dans la recherche floue. L'intégration respecte les principes de Clean Architecture en isolant la logique de recherche dans la couche d'adaptation. Des tests de performance ont été réalisés pour valider l'impact sur les temps de réponse de l'application.
