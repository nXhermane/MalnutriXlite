# ADR 008: Optimisation de la gestion d'état avec react-tracked

## Title

Optimisation de la gestion d'état avec react-tracked pour améliorer les performances

## Status

Accepted

## Context

L'application MalNutrix souffrait de problèmes de performance liés à la gestion d'état complexe, entraînant des re-rendus inutiles et une latence dans les interactions utilisateur. La gestion d'état hybride existante (Zustand + TanStack Query) nécessitait une optimisation pour réduire la consommation mémoire et améliorer la réactivité, particulièrement dans les pages de détail patient où l'état est fréquemment mis à jour.

## Decision

Nous adoptons react-tracked comme bibliothèque d'optimisation d'état pour encapsuler et optimiser les accès à l'état global. Cette décision inclut :

- Intégration de react-tracked dans la hiérarchie des providers au niveau racine (\_layout.tsx)
- Refactorisation des hooks d'état existants pour utiliser les capacités de tracking de react-tracked
- Optimisation des composants consommateurs d'état pour réduire les re-rendus inutiles

## Consequences

### Positive

- Amélioration significative des performances, particulièrement dans les pages à état complexe
- Réduction de la consommation mémoire grâce à une meilleure gestion des re-rendus
- Meilleure réactivité de l'interface utilisateur lors des interactions
- Compatibilité maintenue avec l'écosystème Zustand/TanStack Query existant

### Negative

- Courbe d'apprentissage pour l'équipe de développement
- Complexité accrue dans la gestion d'état pour les nouveaux développeurs
- Dépendance supplémentaire dans l'écosystème de gestion d'état

## Alternatives Considered

- **Recoil**: Écarté en raison de sa complexité et de son statut de projet Meta non maintenu activement
- **Redux Toolkit avec RTK Query**: Écarté car trop lourd pour les besoins d'optimisation ciblée
- **Optimisation manuelle des composants**: Écarté car moins maintenable et plus sujet aux erreurs
- **Pas d'optimisation**: Écarté car les problèmes de performance impactaient l'expérience utilisateur

## Related ADRs

- [ADR 003: State Management Strategy](003-state-management-strategy.md) - Stratégie de gestion d'état de base
- [ADR 001: Clean Architecture Adoption](001-clean-architecture-adoption.md) - Architecture globale impactée par les performances d'état

## Notes

Cette décision s'inscrit dans la stratégie d'optimisation continue des performances de l'application. Des benchmarks de performance ont été établis avant et après l'implémentation pour mesurer l'impact. La migration s'est faite de manière incrémentale pour minimiser les risques.
