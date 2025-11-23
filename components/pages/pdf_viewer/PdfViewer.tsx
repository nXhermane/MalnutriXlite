import { useToast, useUI } from '@/src/context';
import { useDownloadHelpers } from '@/utils/downloadHelpers';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect } from 'react';
import { Center } from '../../ui/center';
import { Text } from '../../ui/text';
import { Fab, FabIcon } from '../../ui/fab';
import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import { ExternalLink } from 'lucide-react-native';
import { VStack } from '../../ui/vstack';
import { Progress, ProgressFilledTrack } from '../../ui/progress';
import Pdf from 'react-native-pdf';
import { Linking } from 'react-native';
import { Loading } from '@/components/custom';
import { Button, ButtonText } from '@/components/ui/button';
import { HStack } from '@/components/ui/hstack';

const PdfCurrentPageStorageKey = (uri: string) => `${uri}_current_page`;
export type PdfSourceUri = `file:///${string}.pdf`;
export type PdfSourceUrl = `https://${string}.pdf`;
export interface PdfViewerProps {
  source: { uri: PdfSourceUri } | { url: PdfSourceUrl };
  forceDownload?: boolean;
}

function PdfViewerComponent({ source, forceDownload }: PdfViewerProps) {
  const [isDownload, setIsDownload] = React.useState<boolean>(false);
  const [uri, setUri] = React.useState<string>('');
  const { colorMode } = useUI();
  const [initialPage, setInitialPage] = React.useState<number>(0);
  const [readProgress, setReadProgress] = React.useState<number>(0);
  const [downloadProgress, setDownloadProgress] = React.useState<number>(0);
  const [downloadError, setDownloadError] = React.useState<boolean>(false);
  const [cachedVersionAvailable, setCachedVersionAvailable] =
    React.useState<boolean>(false);
  const currentPageNumber = React.useRef(0);
  const toast = useToast();
  const { downloadFileWithCache } = useDownloadHelpers({ enableToast: true, enableNotification: false });

  const onUri = async (uri: string, isFromCache: boolean = false) => {
    const info = await FileSystem.getInfoAsync(uri);

    // Pour les fichiers du cache, être plus permissif
    if (!isFromCache && !(info.exists || (info as any).size > 0)) {
      toast.show(
        'Error',
        'Fichier invalide',
        'Le fichier semble vide ou corrompu.'
      );
      return;
    }

    // Pour les fichiers du cache, vérifier au minimum que le fichier existe
    if (isFromCache && !info.exists) {
      toast.show(
        'Error',
        'Fichier cache indisponible',
        "La version en cache n'est plus disponible."
      );
      return;
    }

    setUri(uri);
    setDownloadError(false);
    setCachedVersionAvailable(false);
    const _currentPage = await AsyncStorage.getItem(
      PdfCurrentPageStorageKey(uri)
    );
    if (_currentPage) {
      const $currentPage = JSON.parse(_currentPage);
      setInitialPage($currentPage.currentPageNumber);
      currentPageNumber.current = $currentPage.currentPageNumber;
    }
    setIsDownload(true);
  };

  const checkCachedVersion = async (url: string): Promise<boolean> => {
    const fileName = url.split('/').pop()?.split('?')[0] || 'document.pdf';
    const cachedUri = `${FileSystem.documentDirectory}${fileName}`;
    const info = await FileSystem.getInfoAsync(cachedUri);
    return info.exists && info.size > 0;
  };

  React.useEffect(() => {
    const loadFileAsync = async () => {
      if (!isDownload) {
        if ('uri' in source) {
          onUri(source.uri);
          return;
        } else {
          // Vérifier d'abord si une version en cache existe
          const hasCachedVersion = await checkCachedVersion(source.url);
          setCachedVersionAvailable(hasCachedVersion);

          const uri = await downloadFileWithCache(
            source.url,
            forceDownload,
            setDownloadProgress
          );

          if (uri) {
            onUri(uri);
          } else {
            // Échec du téléchargement - le DownloadManager gère déjà le toast d'erreur réseau
            setDownloadError(true);
            // Garder seulement un toast pour les erreurs spécifiques au composant
            if (hasCachedVersion) {
              toast.show(
                'Info',
                'Version en cache disponible',
                'Une version précédente est disponible hors ligne.'
              );
            }
          }
        }
      }
    };

    loadFileAsync();


  }, [source, forceDownload]);

  useEffect(() => {
    const onUnMount = async () => {
      await AsyncStorage.setItem(
        PdfCurrentPageStorageKey(uri),
        JSON.stringify({ currentPageNumber: currentPageNumber.current })
      );
    };

    return () => {
      onUnMount();
    };
  }, [uri])
  // Gestion des états de chargement et d'erreur
  if (!isDownload || !uri) {
    if (downloadError) {
      // Écran d'erreur avec options de récupération
      return (
        <Center className="flex-1 bg-background-primary px-6">
          <VStack space="lg" className="items-center">
            <Text className="text-center text-xl font-semibold text-typography-primary">
              Échec du téléchargement
            </Text>
            <Text className="mb-4 text-center text-sm text-typography-primary_light">
              {cachedVersionAvailable
                ? 'Impossible de télécharger la dernière version. Une version précédente est disponible.'
                : 'Impossible de télécharger le document. Vérifiez votre connexion internet.'}
            </Text>

            <VStack space="md" className="w-full">
              {cachedVersionAvailable && 'url' in source && (
                <HStack>
                  <Button
                    className="h-v-10 w-full rounded-xl bg-primary-c_light data-[active=true]:bg-white"
                    onPress={async () => {
                      // Ouvrir la version en cache
                      const fileName =
                        source.url.split('/').pop()?.split('?')[0] ||
                        'document.pdf';
                      const cachedUri = `${FileSystem.documentDirectory}${fileName}`;
                      await onUri(cachedUri, true); // Marquer comme venant du cache
                    }}
                  >
                    <ButtonText className="font-h4 font-medium text-white data-[active=true]:text-primary-c_light">
                      Ouvrir version en cache
                    </ButtonText>
                  </Button>
                </HStack>
              )}

              {'url' in source && (
                <HStack>
                  <Button
                    className="h-v-10 w-full rounded-xl bg-secondary-c data-[active=true]:bg-white"
                    onPress={async () => {
                      // Réessayer le téléchargement
                      setDownloadError(false);
                      setDownloadProgress(0);

                      const hasCachedVersion = await checkCachedVersion(
                        source.url
                      );
                      setCachedVersionAvailable(hasCachedVersion);

                      const uri = await downloadFileWithCache(
                        source.url,
                        true, // Force download
                        setDownloadProgress
                      );

                      if (uri) {
                        await onUri(uri);
                      } else {
                        setDownloadError(true);
                      }
                    }}
                  >
                    <ButtonText className="font-h4 font-medium text-white data-[active=true]:text-secondary-c">
                      Réessayer
                    </ButtonText>
                  </Button>
                </HStack>
              )}
            </VStack>
          </VStack>
        </Center>
      );
    }

    // Écran de chargement normal
    return (
      <Center className="flex-1 bg-background-primary">
        <Loading>
          <Center>
            <Text className="mt-4 font-body text-sm font-normal text-typography-primary_light">
              Téléchargement en cours...
            </Text>
            <Progress
              className="mt-3 h-v-1 w-64 bg-background-secondary"
              value={downloadProgress * 100}
            >
              <ProgressFilledTrack className="rounded-full bg-blue-600" />
            </Progress>
          </Center>
        </Loading>
      </Center>
    );
  }

  return (
    <React.Fragment>
      <Fab
        placement="bottom right"
        className="h-12 w-12 bg-primary-c_light"
        onPress={async () => {
          const contentUri = await FileSystem.getContentUriAsync(uri);
          await IntentLauncher.startActivityAsync(
            'android.intent.action.VIEW',
            {
              data: contentUri,
              type: 'application/pdf',
              flags: 1,
            }
          );
        }}
      >
        <FabIcon as={ExternalLink} className="h-6 w-6 text-white" />
      </Fab>
      <VStack className="h-full w-full bg-background-primary">
        <Progress
          value={readProgress}
          orientation="horizontal"
          className="h-v-1 rounded-none bg-background-secondary"
        >
          <ProgressFilledTrack className="rounded-none bg-primary-c_light" />
        </Progress>

        <Pdf
          enableAnnotationRendering={true}
          enableAntialiasing={true}
          enableDoubleTapZoom={true}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          trustAllCerts={true}
          source={{ uri }}
          onLoadComplete={(numberOfPages, filePath, size, tableContent) => {
            console.log('Table content', tableContent);
            // console.log(`Number of pages: ${numberOfPages}`);
          }}
          onPageChanged={(page, numberOfPages) => {
            currentPageNumber.current = page;
            setReadProgress((page / numberOfPages) * 100);
          }}
          onError={error => {
            console.error(error);
            toast.show(
              'Error',
              'Erreur technique',
              "Une erreur s'est producte lors du chargement du document."
            );
          }}
          onPressLink={uri => {
            Linking.openURL(uri);
          }}
          style={{
            flex: 1,
            backgroundColor: colorMode === 'light' ? '#f9f9f9' : '#121212',
            height: 200,
          }}
          page={initialPage}
        />
      </VStack>
    </React.Fragment>
  );
}

export const PdfViewer = React.memo(PdfViewerComponent);
