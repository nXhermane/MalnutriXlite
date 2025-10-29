# ADR 005: Différer la résolution du bug FileProvider Android

## Status

Accepted

## Context

Lors de la migration vers DownloadManager, un bug a été identifié avec l'ouverture externe des fichiers PDF sur Android. L'erreur `Couldn't find meta-data for provider with authority com.nxhermano.malnutrix.FileSystemFileProvider` indique qu'il manque la configuration du FileProvider dans le AndroidManifest.xml.

Ce bug affecte le bouton FAB "ouvrir externe" dans le PDF Viewer, qui utilise `FileSystem.getContentUriAsync()` pour partager des fichiers avec d'autres applications Android.

## Decision

Différer la résolution de ce bug pour se concentrer sur les fonctionnalités critiques de l'application. Le bug sera résolu lors d'un prochain cycle de développement.

## Consequences

### Positive

- ✅ Focus maintenu sur les fonctionnalités critiques (téléchargements, cache, gestion d'erreurs)
- ✅ Migration DownloadManager terminée avec succès
- ✅ Application fonctionnelle pour les cas d'usage principaux

### Negative

- ❌ Bouton "ouvrir externe" non fonctionnel sur Android
- ❌ Utilisateur doit utiliser des workarounds (partage via menu contextuel)
- ❌ Impact mineur sur l'expérience utilisateur

## Alternatives Considered

### 1. Configuration immédiate du FileProvider

- **Rejetée** : Nécessiterait configuration Android manuelle, complexité pour build Expo

### 2. Migration vers Sharing.shareAsync

- **Rejetée** : Change l'UX (menu de partage au lieu d'ouverture directe)

### 3. Correction dans cette session

- **Rejetée** : Risque de retarder la livraison des fonctionnalités critiques

## Related ADRs

- ADR 003: State Management Strategy (contexte DownloadManager)
- ADR 004: UI Framework Selection (contexte composants PDF)

## Notes

### Impact

- Bug non critique : fonctionnalité alternative disponible
- Scope limité : Android uniquement
- Workaround possible : copie manuelle du fichier

### Solutions futures

1. **Configuration AndroidManifest** : Ajouter FileProvider avec autorités correctes
2. **Plugin Expo** : Vérifier si mise à jour Expo résout automatiquement
3. **API alternative** : Migration vers Sharing API si nécessaire

### Priorité

- Faible pour le moment
- À résoudre lors du prochain build Android ou mise à jour Expo
