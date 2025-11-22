import * as FileSystem from 'expo-file-system/legacy';
import {
  useDownloadManager,
  DownloadConfig,
  DownloadObserver,
  DownloadManagerConfig,
} from '../src/services/DownloadManager';

/**
 * Extrait un nom de fichier valide à partir d'une URL.
 * @param url URL complète du fichier à télécharger
 * @returns nom du fichier à utiliser pour le stockage local
 */
export const extractFileNameFromUrl = (url: string): string => {
  try {
    const urlObj = new URL(url);
    // Prend la partie après le dernier slash
    const pathname = urlObj.pathname;
    let filename = pathname.substring(pathname.lastIndexOf('/') + 1);

    // Optionnel : nettoyage pour enlever query params ou autres si présents
    filename = filename.split('?')[0];

    // Si l'URL ne contient pas de nom de fichier, générer un fallback
    if (!filename) {
      filename = 'downloaded_file';
    }
    return filename;
  } catch {
    // En cas d'URL invalide, fallback
    return 'downloaded_file';
  }
};

/**
 * Hook qui fournit des fonctions helper pour le téléchargement avec DownloadManager.
 * Utilise le DownloadManager configuré avec les services de notification et toast.
 *
 * @returns Objet contenant les fonctions helper de téléchargement
 */
export const useDownloadHelpers = (config: DownloadManagerConfig ) => {
  const downloadManager = useDownloadManager(config);

  /**
   * Télécharge un fichier avec cache intelligent en utilisant DownloadManager.
   * Reproduit le comportement de downloadAndCacheFile mais avec DownloadManager.
   *
   * @param fileUrl URL du fichier à télécharger
   * @param forceDownload Force le téléchargement même si le fichier existe
   * @param progressCallback Callback optionnel pour la progression (0-1)
   * @returns chemin local vers le fichier ou null en cas d'erreur
   */
  const downloadFileWithCache = async (
    fileUrl: string,
    forceDownload: boolean = false,
    progressCallback?: (progress: number) => void
  ): Promise<string | null> => {
    try {
      const fileName = extractFileNameFromUrl(fileUrl);
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      console.log('Tentative de téléchargement de', fileUrl, 'vers', fileUri);
      // Vérifier si le fichier existe déjà
      const fileInfo = await FileSystem.getInfoAsync(fileUri);
      console.log(fileInfo)
      if (fileInfo.exists && !forceDownload) {
        return fileUri;
      }

      // Pour forceDownload, télécharger d'abord dans un fichier temporaire
      const tempUri = forceDownload
        ? `${FileSystem.cacheDirectory}temp_${Date.now()}_${fileName}`
        : fileUri;

      // Créer l'observer pour la progression
      const progressObserver: DownloadObserver = {
        onDownloadProgress: (config, progress) => {
          progressCallback?.(progress.progress);
        },
      };

      // Configuration du téléchargement
      const downloadConfig: DownloadConfig = {
        url: fileUrl,
        filename: forceDownload ? `temp_${Date.now()}_${fileName}` : fileName,
        destination: tempUri,
      };

      // Télécharger avec DownloadManager
      const result = await downloadManager.download(downloadConfig, [
        progressObserver,
      ]);

      // Si c'était un forceDownload et que ça a réussi, remplacer l'ancien fichier
      if (forceDownload && result.uri !== fileUri) {
        // Supprimer l'ancien fichier et déplacer le nouveau
        if (fileInfo.exists) {
          await FileSystem.deleteAsync(fileUri, { idempotent: true });
        }
        await FileSystem.moveAsync({ from: result.uri, to: fileUri });
        return fileUri;
      }

      return result.uri;
    } catch (error) {
      console.error('Erreur lors du téléchargement avec cache :', error);
      return null;
    }
  };

  /**
   * Télécharge un fichier temporairement pour vérification (sans le garder en cache).
   * Utile pour vérifier les mises à jour sans remplacer la version locale.
   *
   * @param fileUrl URL du fichier à télécharger
   * @returns contenu du fichier téléchargé ou null en cas d'erreur
   */
  const downloadTempFile = async (fileUrl: string): Promise<string | null> => {
    try {
      const fileName = extractFileNameFromUrl(fileUrl);
      const tempUri = `${FileSystem.cacheDirectory}temp_${Date.now()}_${fileName}`;

      const downloadConfig: DownloadConfig = {
        url: fileUrl,
        filename: `temp_${Date.now()}_${fileName}`,
        destination: tempUri,
      };

      const result = await downloadManager.download(downloadConfig);

      // Lire le contenu du fichier temporaire
      const content = await FileSystem.readAsStringAsync(result.uri);

      // Supprimer le fichier temporaire
      await FileSystem.deleteAsync(result.uri, { idempotent: true });

      return content;
    } catch (error) {
      console.error('Erreur lors du téléchargement temporaire :', error);
      return null;
    }
  };

  return {
    downloadFileWithCache,
    downloadTempFile,
  };
};
