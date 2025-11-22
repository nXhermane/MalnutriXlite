import { IZipProcessor } from './IZipProcessor';
import * as FileSystem from 'expo-file-system/legacy';
import { unzip } from 'react-native-zip-archive';
import {
  IZipProcessorObserver,
  ZipProgressEvent,
} from './ZipProcessorObserver';
import {
  DownloadManager,
  DownloadObserver,
  DownloadConfig,
  DownloadProgress,
} from '../../../src/services/DownloadManager';

class NativeZipProcessor implements IZipProcessor {
  constructor(
    private allowedExtensions: string[] = [],
    private observer?: IZipProcessorObserver
  ) {
    console.log('NativeZipProcessor initialized with:', this.allowedExtensions);
  }

  async load(zipUrl: string): Promise<Map<string, string>> {
    const zipFilename = this.extractFilenameFromUrl(zipUrl);
    const zipPath = `${FileSystem.cacheDirectory}${zipFilename}`;
    const destPath = `${FileSystem.cacheDirectory}unzipped_${Date.now()}/`;

    // Phase weights for better progress calculation
    const PHASE_WEIGHTS = {
      download: 0.6, // 60% of total progress
      extract: 0.2, // 20% of total progress
      read: 0.2, // 20% of total progress
    };

    let totalProgress = 0;

    // Create download observer to bridge DownloadManager events to ZipProcessor observer
    const downloadObserver: DownloadObserver = {
      onDownloadStart: config => {
        this.emit({ type: 'start', message: 'Début du téléchargement' });
      },
      onDownloadProgress: (config, progress) => {
        // Download progress contributes to 60% of total
        const downloadContribution = progress.progress * PHASE_WEIGHTS.download;
        const overallProgress = downloadContribution;

        this.emit({
          type: 'download',
          message: `Téléchargement: ${Math.round(progress.progress * 100)}%`,
          progress: overallProgress,
        });
      },
      onDownloadComplete: (config, result) => {
        totalProgress = PHASE_WEIGHTS.download; // 60% completed
        this.emit({
          type: 'download',
          message: 'Téléchargement terminé',
          filePath: result.uri,
          progress: totalProgress,
        });
      },
      onDownloadError: (config, error) => {
        this.emit({
          type: 'error',
          message: `Erreur de téléchargement: ${error.message}`,
        });
      },
    };

    const downloadManager = DownloadManager.getInstance();

    // Download the ZIP file using DownloadManager
    const downloadConfig: DownloadConfig = {
      url: zipUrl,
      filename: zipFilename,
      destination: zipPath,
    };

    await downloadManager.download(downloadConfig, [downloadObserver]);

    // Extract the ZIP file with progress
    this.emit({
      type: 'extract',
      message: "Début de l'extraction",
      progress: totalProgress,
    });

    // Simulate extraction progress (react-native-zip-archive doesn't provide progress)
    const extractionSteps = 10;
    for (let i = 1; i <= extractionSteps; i++) {
      await new Promise(resolve => setTimeout(resolve, 50)); // Small delay for UX
      const extractionProgress = (i / extractionSteps) * PHASE_WEIGHTS.extract;
      totalProgress = PHASE_WEIGHTS.download + extractionProgress;

      this.emit({
        type: 'extract',
        message: `Extraction: ${Math.round((i / extractionSteps) * 100)}%`,
        progress: totalProgress,
      });
    }

    await unzip(zipPath, destPath);

    totalProgress = PHASE_WEIGHTS.download + PHASE_WEIGHTS.extract; // 80% completed
    this.emit({
      type: 'extract',
      message: 'Extraction terminée',
      filePath: destPath,
      progress: totalProgress,
    });

    // Read all files from the extracted directory with progress
    this.emit({
      type: 'read',
      message: 'Début de la lecture des fichiers',
      progress: totalProgress,
    });

    const map = new Map<string, string>();
    await this.readAllWithProgress(
      destPath,
      map,
      destPath,
      PHASE_WEIGHTS,
      totalProgress
    );

    totalProgress = 1.0; // 100% completed
    this.emit({
      type: 'done',
      message: 'Lecture terminée',
      progress: totalProgress,
    });

    // Cleanup: remove the ZIP file
    try {
      await FileSystem.deleteAsync(zipPath, { idempotent: true });
    } catch (error) {
      console.warn('Failed to cleanup ZIP file:', error);
    }

    return map;
  }

  // Process a local ZIP file (already downloaded)
  async processLocalFile(zipPath: string): Promise<Map<string, string>> {
    const destPath = `${FileSystem.cacheDirectory}unzipped_${Date.now()}/`;

    // Phase weights for processing only (no download)
    const PHASE_WEIGHTS = {
      extract: 0.5, // 50% of total progress
      read: 0.5, // 50% of total progress
    };

    let totalProgress = 0;

    // Extract the ZIP file with progress
    this.emit({
      type: 'extract',
      message: "Début de l'extraction",
      progress: totalProgress,
    });

    // Simulate extraction progress
    const extractionSteps = 10;
    for (let i = 1; i <= extractionSteps; i++) {
      await new Promise(resolve => setTimeout(resolve, 50));
      const extractionProgress = (i / extractionSteps) * PHASE_WEIGHTS.extract;
      totalProgress = extractionProgress;

      this.emit({
        type: 'extract',
        message: `Extraction: ${Math.round((i / extractionSteps) * 100)}%`,
        progress: totalProgress,
      });
    }

    await unzip(zipPath, destPath);

    totalProgress = PHASE_WEIGHTS.extract; // 50% completed
    this.emit({
      type: 'extract',
      message: 'Extraction terminée',
      filePath: destPath,
      progress: totalProgress,
    });

    // Read all files from the extracted directory with progress
    this.emit({
      type: 'extract',
      message: 'Début de la lecture des fichiers',
      progress: totalProgress,
    });

    const map = new Map<string, string>();
    await this.readAllWithProgress(
      destPath,
      map,
      destPath,
      PHASE_WEIGHTS,
      totalProgress
    );

    totalProgress = 1.0; // 100% completed
    this.emit({
      type: 'done',
      message: 'Lecture terminée',
      progress: totalProgress,
    });

    // Cleanup: remove the ZIP file
    try {
      await FileSystem.deleteAsync(zipPath, { idempotent: true });
    } catch (error) {
      console.warn('Failed to cleanup ZIP file:', error);
    }

    return map;
  }

  private extractFilenameFromUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      let filename = pathname.substring(pathname.lastIndexOf('/') + 1);
      filename = filename.split('?')[0];
      return filename || `download_${Date.now()}.zip`;
    } catch {
      return `download_${Date.now()}.zip`;
    }
  }

  private async readAllWithProgress(
    current: string,
    map: Map<string, string>,
    root: string,
    phaseWeights: any,
    totalProgress: number
  ): Promise<void> {
    const files = await FileSystem.readDirectoryAsync(current);
    const allowedFiles: string[] = [];

    // First pass: collect all allowed files recursively
    await this.collectAllowedFiles(current, allowedFiles, root);

    // Second pass: read files with progress
    for (let i = 0; i < allowedFiles.length; i++) {
      const relativePath = allowedFiles[i];
      const fullPath = `${root}${relativePath}`;
      const content = await FileSystem.readAsStringAsync(fullPath);
      map.set(relativePath, content);

      // Update progress for reading phase
      const readProgress = ((i + 1) / allowedFiles.length) * phaseWeights.read;
      const currentTotalProgress =
        phaseWeights.download + phaseWeights.extract + readProgress;

      this.emit({
        type: 'read',
        filePath: relativePath,
        message: `Lecture: ${i + 1}/${allowedFiles.length} fichiers`,
        progress:  currentTotalProgress,
      });
    }
  }

  private async collectAllowedFiles(
    current: string,
    allowedFiles: string[],
    root: string
  ): Promise<void> {
    const files = await FileSystem.readDirectoryAsync(current);
    for (const file of files) {
      const fullPath = `${current}${file}`;
      const info = await FileSystem.getInfoAsync(fullPath);
      if (info.isDirectory) {
        await this.collectAllowedFiles(`${fullPath}/`, allowedFiles, root);
      } else if (this.isAllowed(file)) {
        const relativePath = fullPath.replace(root, '');
        allowedFiles.push(relativePath);
      }
    }
  }

  private async readAll(
    current: string,
    map: Map<string, string>,
    root: string
  ): Promise<void> {
    const files = await FileSystem.readDirectoryAsync(current);
    for (const file of files) {
      const fullPath = `${current}${file}`;
      const info = await FileSystem.getInfoAsync(fullPath);
      if (info.isDirectory) {
        await this.readAll(`${fullPath}/`, map, root);
      } else if (this.isAllowed(file)) {
        const content = await FileSystem.readAsStringAsync(fullPath);
        const relativePath = fullPath.replace(root, '');
        map.set(relativePath, content);
        this.emit({
          type: 'read',
          filePath: relativePath,
          message: `Lecture de ${relativePath}`,
        });
      }
    }
  }

  private isAllowed(path: string): boolean {
    if (this.allowedExtensions.length === 0) return true;
    return this.allowedExtensions.some(ext => path.toLowerCase().endsWith(ext));
  }

  private emit(event: ZipProgressEvent) {
    if (this.observer) {
      this.observer.onProgress(event);
    }
  }
}

export default NativeZipProcessor;
