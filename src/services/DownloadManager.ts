import * as FileSystem from 'expo-file-system/legacy';
import { useNotificationService } from '../context/NotificationServiceContext';
import { NotificationType } from '../../adapter/services/Notification/NotificationService';
import { checkFullNetworkConnectivity } from '../../utils/networkUtils';
import { useToast } from '../context/ToastContext';
import { ToastPlacement } from '@gluestack-ui/core/lib/esm/toast/creator/types';

// Types for download configuration
export interface DownloadConfig {
  url: string;
  filename: string;
  destination?: string;
  headers?: Record<string, string>;
  timeout?: number;
  resumeData?: string; // For resumable downloads
}

export interface DownloadProgress {
  totalBytes: number;
  receivedBytes: number;
  progress: number; // 0-1
  speed?: number; // bytes per second
  estimatedTimeRemaining?: number;
}

export interface DownloadResult {
  uri: string;
  headers: Record<string, string>;
  status: number;
  md5?: string;
}

// Observer interface for external monitoring
export interface DownloadObserver {
  onDownloadStart?: (config: DownloadConfig) => void;
  onDownloadProgress?: (
    config: DownloadConfig,
    progress: DownloadProgress
  ) => void;
  onDownloadComplete?: (config: DownloadConfig, result: DownloadResult) => void;
  onDownloadError?: (config: DownloadConfig, error: Error) => void;
  onDownloadCancel?: (config: DownloadConfig) => void;
}

// Internal download state
interface DownloadState {
  config: DownloadConfig;
  downloadResumable?: FileSystem.DownloadResumable;
  observers: Set<DownloadObserver>;
  startTime: number;
  lastProgressTime: number;
  lastReceivedBytes: number;
  isActive: boolean;
  notificationId?: string;
}

export interface ToastService {
  show: (
    type: 'Success' | 'Error' | 'Info' | 'NetWork' | 'UserCancelled',
    title?: string,
    desc?: string,
    placement?: ToastPlacement
  ) => void;
}

export class DownloadManager {
  private static instance: DownloadManager;
  private downloads = new Map<string, DownloadState>();
  private globalObservers = new Set<DownloadObserver>();
  private notificationService?: any;
  private toastService?: ToastService;

  private constructor() {
    // Notification service will be set via setNotificationService
    this.notificationService = undefined;
  }

  static getInstance(): DownloadManager {
    if (!DownloadManager.instance) {
      DownloadManager.instance = new DownloadManager();
    }
    return DownloadManager.instance;
  }

  // Set notification service (call this in React context)
  setNotificationService(service: ReturnType<typeof useNotificationService>) {
    this.notificationService = service;
    console.log('[DownloadManager] Notification service set:', !!service);
  }
  notificationServiceExist(): boolean {
    return !!this.notificationService;
  }

  // Set toast service (call this in React context)
  setToastService(service: ToastService) {
    this.toastService = service;
    console.log('[DownloadManager] Toast service set:', !!service);
  }
  toastServiceExist(): boolean {
    return !!this.toastService;
  }

  // Add global observer for all downloads
  addGlobalObserver(observer: DownloadObserver): () => void {
    this.globalObservers.add(observer);
    return () => this.globalObservers.delete(observer);
  }

  // Remove global observer
  removeGlobalObserver(observer: DownloadObserver): void {
    this.globalObservers.delete(observer);
  }

  // Start a download with observers
  async download(
    config: DownloadConfig,
    observers: DownloadObserver[] = []
  ): Promise<DownloadResult> {
    const downloadId = this.generateDownloadId(config);

    if (this.downloads.has(downloadId)) {
      throw new Error(`Download already in progress for ${config.filename}`);
    }

    const state: DownloadState = {
      config,
      observers: new Set(observers),
      startTime: Date.now(),
      lastProgressTime: Date.now(),
      lastReceivedBytes: 0,
      isActive: true,
    };

    this.downloads.set(downloadId, state);

    try {
      // Vérifier la connectivité réseau avant de commencer le téléchargement
      console.log(
        '[DownloadManager] Vérification de la connectivité réseau...'
      );
      const connectivityResult = await checkFullNetworkConnectivity();

      if (
        !connectivityResult.isConnected ||
        !connectivityResult.canReachInternet
      ) {
        console.log(
          '[DownloadManager] Pas de connexion internet détectée:',
          connectivityResult.message
        );
        console.log(
          '[DownloadManager] Toast service disponible:',
          !!this.toastService
        );

        // Afficher le toast d'erreur réseau
        if (this.toastService) {
          console.log('[DownloadManager] Affichage du toast de connexion...');
          console.log(
            '[DownloadManager] Toast service type:',
            typeof this.toastService.show
          );
          this.toastService.show(
            'NetWork',
            'Connexion requise',
            connectivityResult.message ||
              'Vérifiez votre connexion internet avant de télécharger.'
          );
          console.log('[DownloadManager] Toast affiché avec succès');
        } else {
          console.warn(
            '[DownloadManager] Toast service non disponible - vérifiez que useDownloadManager est utilisé'
          );
        }

        // Annuler le téléchargement et notifier les observers
        this.notifyObservers(
          state,
          'error',
          new Error('No internet connection')
        );

        // Attendre un court instant pour permettre au toast de s'afficher
        await new Promise(resolve => setTimeout(resolve, 100));

        throw new Error('No internet connection available for download');
      }

      console.log('[DownloadManager] Connectivité vérifiée avec succès');

      // Notify start
      this.notifyObservers(state, 'start');

      // Show single progress notification that auto-updates
      if (this.notificationService) {
        state.notificationId = `download_${downloadId}`;
        await this.notificationService.showProgressNotification(
          state.notificationId,
          `Téléchargement: ${config.filename}`,
          { progress: 0, message: 'Démarrage du téléchargement...' },
          NotificationType.DOWNLOAD_PROGRESS
        );
      }

      // Create download resumable
      const downloadResumable = FileSystem.createDownloadResumable(
        config.url,
        this.getDestinationPath(config),
        {
          headers: config.headers,
          sessionType: FileSystem.FileSystemSessionType.BACKGROUND,
        },
        downloadProgress => {
          this.handleProgress(downloadId, downloadProgress);
        }
      );

      state.downloadResumable = downloadResumable;

      // Start download
      const result = await downloadResumable.downloadAsync();

      if (!result) {
        throw new Error('Download failed - no result returned');
      }

      const downloadResult: DownloadResult = {
        uri: result.uri,
        headers: result.headers || {},
        status: result.status,
        md5: result.md5,
      };

      // Notify completion
      this.notifyObservers(state, 'complete', downloadResult);

      // Complete notification (will auto-hide after delay)
      if (this.notificationService && state.notificationId) {
        await this.notificationService.showProgressNotification(
          state.notificationId,
          `Téléchargement: ${config.filename}`,
          { progress: 100, message: 'Téléchargement terminé !' },
          NotificationType.DOWNLOAD_PROGRESS
        );

        // Auto-hide after 2 seconds
        setTimeout(() => {
          this.notificationService?.cancelNotification(state.notificationId!);
        }, 2000);
      }

      return downloadResult;
    } catch (error) {
      const err = error as Error;
      this.notifyObservers(state, 'error', err);

      // Update notification for error
      if (this.notificationService && state.notificationId) {
        await this.notificationService.cancelNotification(state.notificationId);
      }

      throw err;
    } finally {
      // Cleanup
      state.isActive = false;
      this.downloads.delete(downloadId);
    }
  }

  // Cancel a download
  async cancelDownload(config: DownloadConfig): Promise<void> {
    const downloadId = this.generateDownloadId(config);
    const state = this.downloads.get(downloadId);

    if (state && state.downloadResumable) {
      await state.downloadResumable.cancelAsync();
      this.notifyObservers(state, 'cancel');

      // Cancel notification
      if (this.notificationService && state.notificationId) {
        await this.notificationService.cancelNotification(state.notificationId);
      }

      this.downloads.delete(downloadId);
    }
  }

  // Pause a download (save resume data)
  async pauseDownload(
    config: DownloadConfig
  ): Promise<FileSystem.DownloadPauseState | null> {
    const downloadId = this.generateDownloadId(config);
    const state = this.downloads.get(downloadId);

    if (state && state.downloadResumable) {
      const resumeData = await state.downloadResumable.pauseAsync();
      state.isActive = false;
      return resumeData;
    }

    return null;
  }

  // Resume a download
  async resumeDownload(config: DownloadConfig): Promise<DownloadResult> {
    const downloadId = this.generateDownloadId(config);
    const state = this.downloads.get(downloadId);

    if (state && state.downloadResumable) {
      state.isActive = true;

      const result = await state.downloadResumable.resumeAsync();

      if (!result) {
        throw new Error('Resume failed - no result returned');
      }

      const downloadResult: DownloadResult = {
        uri: result.uri,
        headers: result.headers || {},
        status: result.status,
        md5: result.md5,
      };

      this.notifyObservers(state, 'complete', downloadResult);
      return downloadResult;
    }

    throw new Error('No resumable download found to resume');
  }

  // Get download progress
  getDownloadProgress(config: DownloadConfig): DownloadProgress | null {
    const downloadId = this.generateDownloadId(config);
    const state = this.downloads.get(downloadId);

    if (!state) return null;

    // This is a simplified progress - in real implementation,
    // you'd track this in the progress callback
    return {
      totalBytes: 0, // Would be set from server headers
      receivedBytes: 0,
      progress: 0,
    };
  }

  // Check if download is active
  isDownloadActive(config: DownloadConfig): boolean {
    const downloadId = this.generateDownloadId(config);
    const state = this.downloads.get(downloadId);
    return state?.isActive || false;
  }

  // Get all active downloads
  getActiveDownloads(): DownloadConfig[] {
    return Array.from(this.downloads.values())
      .filter(state => state.isActive)
      .map(state => state.config);
  }

  // Cancel all downloads
  async cancelAllDownloads(): Promise<void> {
    const promises = Array.from(this.downloads.values())
      .filter(state => state.isActive)
      .map(state => this.cancelDownload(state.config));

    await Promise.all(promises);
  }

  private generateDownloadId(config: DownloadConfig): string {
    return `${config.url}_${config.filename}`;
  }

  private getDestinationPath(config: DownloadConfig): string {
    if (config.destination) {
      return config.destination;
    }

    // Default to cache directory
    return `${FileSystem.cacheDirectory}${config.filename}`;
  }

  private handleProgress(
    downloadId: string,
    downloadProgress: FileSystem.DownloadProgressData
  ) {
    const state = this.downloads.get(downloadId);
    if (!state) return;

    const now = Date.now();
    const timeDiff = (now - state.lastProgressTime) / 1000; // seconds
    const bytesDiff =
      downloadProgress.totalBytesWritten - state.lastReceivedBytes;
    const speed = timeDiff > 0 ? bytesDiff / timeDiff : 0;

    const progress: DownloadProgress = {
      totalBytes: downloadProgress.totalBytesExpectedToWrite,
      receivedBytes: downloadProgress.totalBytesWritten,
      progress:
        downloadProgress.totalBytesExpectedToWrite > 0
          ? downloadProgress.totalBytesWritten /
            downloadProgress.totalBytesExpectedToWrite
          : 0,
      speed,
      estimatedTimeRemaining:
        speed > 0
          ? (downloadProgress.totalBytesExpectedToWrite -
              downloadProgress.totalBytesWritten) /
            speed
          : undefined,
    };

    // Update state
    state.lastProgressTime = now;
    state.lastReceivedBytes = downloadProgress.totalBytesWritten;

    // Notify observers
    this.notifyObservers(state, 'progress', progress);

    // Update notification (single notification that auto-updates)
    if (this.notificationService && state.notificationId) {
      const progressPercent = Math.round(progress.progress * 100);
      const speedText = this.formatSpeed(speed);
      const message = speedText
        ? `${progressPercent}% - ${speedText}`
        : `${progressPercent}%`;

      this.notificationService
        .showProgressNotification(
          state.notificationId,
          `Téléchargement: ${state.config.filename}`,
          { progress: progressPercent, message },
          NotificationType.DOWNLOAD_PROGRESS
        )
        .catch(() => {
          // Ignore notification errors
        });
    }
  }

  private notifyObservers(
    state: DownloadState,
    event: 'start' | 'progress' | 'complete' | 'error' | 'cancel',
    data?: any
  ) {
    // Notify download-specific observers
    state.observers.forEach(observer => {
      try {
        switch (event) {
          case 'start':
            observer.onDownloadStart?.(state.config);
            break;
          case 'progress':
            observer.onDownloadProgress?.(state.config, data);
            break;
          case 'complete':
            observer.onDownloadComplete?.(state.config, data);
            break;
          case 'error':
            observer.onDownloadError?.(state.config, data);
            break;
          case 'cancel':
            observer.onDownloadCancel?.(state.config);
            break;
        }
      } catch (error) {
        console.error('Error in download observer:', error);
      }
    });

    // Notify global observers
    this.globalObservers.forEach(observer => {
      try {
        switch (event) {
          case 'start':
            observer.onDownloadStart?.(state.config);
            break;
          case 'progress':
            observer.onDownloadProgress?.(state.config, data);
            break;
          case 'complete':
            observer.onDownloadComplete?.(state.config, data);
            break;
          case 'error':
            observer.onDownloadError?.(state.config, data);
            break;
          case 'cancel':
            observer.onDownloadCancel?.(state.config);
            break;
        }
      } catch (error) {
        console.error('Error in global download observer:', error);
      }
    });
  }

  private formatSpeed(bytesPerSecond: number): string {
    if (bytesPerSecond < 1024) {
      return `${Math.round(bytesPerSecond)} B/s`;
    } else if (bytesPerSecond < 1024 * 1024) {
      return `${Math.round(bytesPerSecond / 1024)} KB/s`;
    } else {
      return `${Math.round(bytesPerSecond / (1024 * 1024))} MB/s`;
    }
  }
}

export interface DownloadManagerConfig {
  enableNotification?: boolean ,
  enableToast?: boolean 
}
// React hook for using DownloadManager
export function useDownloadManager({enableNotification = true,enableToast = true}: DownloadManagerConfig = {enableNotification: true, enableToast: true }) {
  const notificationService = useNotificationService();
  const toast = useToast();
  const downloadManager = DownloadManager.getInstance();

  // Set notification service when hook is used
  if (!downloadManager.notificationServiceExist() && enableNotification)
    downloadManager.setNotificationService(notificationService);

  // Set toast service when hook is used
  if (!downloadManager.toastServiceExist() && enableToast)
    downloadManager.setToastService(toast);

  return downloadManager;
}
