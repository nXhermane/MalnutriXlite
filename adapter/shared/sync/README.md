# SyncOrchestrator - Guide d'utilisation

## Vue d'ensemble

Le `SyncOrchestrator` coordonne la synchronisation de toutes les entités de l'application avec Firebase. Il respecte l'ordre des dépendances et fournit des callbacks de progression en temps réel.

## Utilisation de base

```typescript
import { SyncOrchestrator, SyncService, SyncProgressEvent } from '@adapter/shared/sync';

// Créer le service de synchronisation
const syncService = new SyncService(actionQueue);

// Créer l'orchestrateur avec callback de progression
const orchestrator = new SyncOrchestrator(syncService, (event: SyncProgressEvent) => {
  console.log(`Progress: ${event.data.progress}% - ${event.data.message}`);
});

// Lancer la synchronisation complète
const result = await orchestrator.syncAll();
```

## Callbacks de progression

### Événements disponibles

- `'started'` : Synchronisation démarrée
- `'entity_started'` : Début de synchronisation d'une entité
- `'entity_completed'` : Entité synchronisée avec succès
- `'entity_failed'` : Échec de synchronisation d'une entité
- `'completed'` : Synchronisation terminée avec succès
- `'failed'` : Synchronisation terminée avec erreurs
- `'aborted'` : Synchronisation annulée

### Structure des événements

```typescript
interface SyncProgressEvent {
  type: 'started' | 'entity_started' | 'entity_completed' | 'entity_failed' | 'completed' | 'failed' | 'aborted';
  timestamp: Date;
  data: {
    totalEntities: number;        // Nombre total d'entités à synchroniser
    completedEntities: number;    // Nombre d'entités terminées
    currentEntity?: string;       // Entité en cours (optionnel)
    progress: number;             // Pourcentage d'avancement (0-100)
    message?: string;             // Message descriptif
    error?: string;               // Message d'erreur (si applicable)
    estimatedTimeRemaining?: number; // Temps restant estimé en secondes
  };
}
```

## Exemple complet avec React Hook

```typescript
import { useState, useEffect } from 'react';
import { SyncOrchestrator, SyncProgressEvent } from '@adapter/shared/sync';

export function useSync() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentEntity, setCurrentEntity] = useState<string>();
  const [message, setMessage] = useState<string>();

  const [orchestrator] = useState(() => {
    const syncService = new SyncService(actionQueue);
    return new SyncOrchestrator(syncService);
  });

  useEffect(() => {
    // Configurer le callback de progression
    orchestrator.setProgressCallback((event: SyncProgressEvent) => {
      setProgress(event.data.progress);
      setCurrentEntity(event.data.currentEntity);
      setMessage(event.data.message);

      switch (event.type) {
        case 'started':
          setIsSyncing(true);
          break;
        case 'completed':
        case 'failed':
        case 'aborted':
          setIsSyncing(false);
          break;
      }
    });
  }, [orchestrator]);

  const syncAll = async () => {
    try {
      const result = await orchestrator.syncAll();
      return result;
    } catch (error) {
      console.error('Sync failed:', error);
      throw error;
    }
  };

  const abort = () => {
    orchestrator.abort();
  };

  return {
    syncAll,
    abort,
    isSyncing: orchestrator.isSyncInProgress(),
    progress,
    currentEntity,
    message
  };
}
```

## Ordre de synchronisation

Les entités sont synchronisées dans cet ordre pour respecter les dépendances FK :

1. **Base entities** (pas de dépendances)
   - `patient`
   - `reminder`

2. **Entities dépendant de patient**
   - `medical_record`
   - `nutritional_diagnostic`
   - `patient_diagnostic_data`
   - `nutritional_assessment_result`

3. **Care entities** (ordonnées pour la cohérence)
   - `patient_care_session` (core)
   - `patient_current_state`
   - `daily_care_journal`
   - `daily_monitoring_task`
   - `patient_care_session_next` (next)
   - `daily_care_record`
   - `daily_care_action`
   - `on_going_treatment`
   - `care_phase`
   - `message`
   - `monitoring_parameter`

## Gestion d'erreurs

- Les erreurs sur une entité n'arrêtent pas la synchronisation des autres
- Le résultat final indique le succès global
- Chaque entité a son propre statut dans les détails

## Annulation

```typescript
// Annuler la synchronisation en cours
orchestrator.abort();
```

## Synchronisation d'une entité spécifique

```typescript
// Synchroniser seulement les patients
const result = await orchestrator.syncEntity('patient');
