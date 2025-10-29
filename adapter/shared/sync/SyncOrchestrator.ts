import { SyncService } from './service/SyncService';
import {
  SyncResult,
  SyncProgressCallback,
  SyncProgressEvent,
} from './syncTypes';

/**
 * SyncOrchestrator - Coordonnateur de synchronisation globale
 *
 * Orchestre la synchronisation de toutes les entités selon le plan original :
 * - Utilise les sync ports via SyncService pour chaque entité
 * - Respecte l'ordre des dépendances entre entités
 * - Coordonne PUSH/PULL + résolution de conflits
 * - Fournit interface unifiée pour l'UI avec callbacks de progression
 */
export class SyncOrchestrator {
  private isRunning = false;
  private abortController?: AbortController;
  private startTime?: Date;
  private progressCallback?: SyncProgressCallback;

  // Ordre de synchronisation respectant les dépendances FK
  private readonly syncOrder = [
    // Base entities (no dependencies)
    'patient',
    'reminder',

    // Entities depending on patient
    'medical_record',
    'next_medical_record',
    'nutritional_diagnostic',
    'next_nutritional_diagnostic',
    'patient_diagnostic_data',
    'nutritional_assessment_result',

    // Care entities (can be parallel but ordered for consistency)
    'patient_care_session', // core
    'patient_current_state',
    'daily_care_journal',
    'daily_monitoring_task',
    'patient_care_session_next', // next
    'daily_care_record',
    'daily_care_action',
    'on_going_treatment',
    'care_phase',
    'message',
    'monitoring_parameter',
  ];

  constructor(
    private syncService: SyncService,
    progressCallback?: SyncProgressCallback
  ) {
    this.progressCallback = progressCallback;
  }

  /**
   * Définit le callback de progression
   */
  setProgressCallback(callback: SyncProgressCallback): void {
    this.progressCallback = callback;
  }

  /**
   * Synchronise toutes les entités dans l'ordre défini
   */
  async syncAll(): Promise<SyncResult> {
    if (this.isRunning) {
      throw new Error('Sync already in progress');
    }

    this.isRunning = true;
    this.startTime = new Date();
    this.abortController = new AbortController();

    const details: Array<{
      entity: string;
      status: 'success' | 'error' | 'skipped';
      message?: string;
      error?: string;
    }> = [];

    try {
      // Événement de démarrage
      this.emitProgress({
        type: 'started',
        timestamp: new Date(),
        data: {
          totalEntities: this.syncOrder.length,
          completedEntities: 0,
          progress: 0,
          message: 'Starting synchronization...',
          estimatedTimeRemaining: undefined,
        },
      });

      let completedCount = 0;

      for (let i = 0; i < this.syncOrder.length; i++) {
        const entityType = this.syncOrder[i];

        if (this.abortController.signal.aborted) {
          this.emitProgress({
            type: 'aborted',
            timestamp: new Date(),
            data: {
              totalEntities: this.syncOrder.length,
              completedEntities: completedCount,
              progress: (completedCount / this.syncOrder.length) * 100,
              message: 'Synchronization aborted',
            },
          });
          details.push({
            entity: entityType,
            status: 'skipped',
            message: 'Sync aborted',
          });
          break;
        }

        // Événement de début d'entité
        this.emitProgress({
          type: 'entity_started',
          timestamp: new Date(),
          data: {
            totalEntities: this.syncOrder.length,
            completedEntities: completedCount,
            currentEntity: entityType,
            progress: (i / this.syncOrder.length) * 100,
            message: `Syncing ${entityType}...`,
          },
        });

        try {
          // Utiliser SyncService pour synchroniser cette entité
          const result = await this.syncService.syncEntity(entityType);

          // Convertir le résultat du service en format interne
          for (const detail of result.details) {
            details.push({
              entity: detail.entity,
              status:
                detail.status === 'success'
                  ? 'success'
                  : detail.status === 'error'
                    ? 'error'
                    : 'skipped',
              message: detail.message,
              error: detail.error,
            });
          }

          completedCount++;
          const progress = (completedCount / this.syncOrder.length) * 100;

          // Événement de fin d'entité réussie
          this.emitProgress({
            type: 'entity_completed',
            timestamp: new Date(),
            data: {
              totalEntities: this.syncOrder.length,
              completedEntities: completedCount,
              currentEntity: entityType,
              progress,
              message: `${entityType} synchronized successfully`,
            },
          });
        } catch (error) {
          const errorMsg = `Sync failed: ${error}`;
          details.push({
            entity: entityType,
            status: 'error',
            error: errorMsg,
          });

          // Événement d'échec d'entité
          this.emitProgress({
            type: 'entity_failed',
            timestamp: new Date(),
            data: {
              totalEntities: this.syncOrder.length,
              completedEntities: completedCount,
              currentEntity: entityType,
              progress: (i / this.syncOrder.length) * 100,
              message: `${entityType} synchronization failed`,
              error: errorMsg,
            },
          });

          console.error(`Failed to sync ${entityType}:`, error);
        }
      }

      const hasErrors = details.some(d => d.status === 'error');
      const endTime = new Date();
      const duration =
        endTime.getTime() - (this.startTime?.getTime() || endTime.getTime());

      // Événement de fin
      this.emitProgress({
        type: hasErrors ? 'failed' : 'completed',
        timestamp: endTime,
        data: {
          totalEntities: this.syncOrder.length,
          completedEntities: completedCount,
          progress: 100,
          message: hasErrors
            ? `Synchronization completed with errors (${completedCount}/${this.syncOrder.length} entities)`
            : `Synchronization completed successfully (${completedCount}/${this.syncOrder.length} entities)`,
        },
      });

      return {
        success: !hasErrors,
        details,
      };
    } finally {
      this.isRunning = false;
      this.startTime = undefined;
      this.abortController = undefined;
    }
  }

  /**
   * Synchronise une entité spécifique
   */
  async syncEntity(entityType: string): Promise<SyncResult> {
    try {
      const result = await this.syncService.syncEntity(entityType);

      // Convertir le résultat
      const details = result.details.map(detail => ({
        entity: detail.entity,
        status:
          detail.status === 'success'
            ? ('success' as const)
            : detail.status === 'error'
              ? ('error' as const)
              : ('skipped' as const),
        message: detail.message,
        error: detail.error,
      }));

      return {
        success: result.success,
        details,
      };
    } catch (error) {
      return {
        success: false,
        details: [
          {
            entity: entityType,
            status: 'error',
            error: `Sync failed: ${error}`,
          },
        ],
      };
    }
  }

  /**
   * Annule la synchronisation en cours
   */
  abort(): void {
    if (this.abortController) {
      this.abortController.abort();
    }
  }

  /**
   * Vérifie si une synchronisation est en cours
   */
  isSyncInProgress(): boolean {
    return this.isRunning;
  }

  /**
   * Émet un événement de progression
   */
  private emitProgress(event: SyncProgressEvent): void {
    if (this.progressCallback) {
      try {
        this.progressCallback(event);
      } catch (error) {
        console.error('Error in progress callback:', error);
      }
    }
  }
}
