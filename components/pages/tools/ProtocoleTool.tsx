import React, { useCallback, useEffect, useState } from 'react';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Image } from "@/components/ui/image"
import { Text } from '@/components/ui/text';
import { View } from '@/components/ui/view';
import { FlatList, ListRenderItemInfo, ToastAndroid } from 'react-native';
import { CardPressEffect, FadeInCardY } from '@/components/custom/motion';
import { Divider } from '@/components/ui/divider';
import { router } from 'expo-router';
import { useDownloadHelpers } from '@/utils/downloadHelpers';
import { CORE_CONFIG } from '@/adapter/config/core';
import * as FileSystem from 'expo-file-system/legacy';
import { Fab, FabIcon } from '@/components/ui/fab';
import { ArrowDownCircle, Calendar, Tag } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useToast } from '@/src/context';
import { PdfSourceUrl } from '../pdf_viewer';
import { Icon } from '@/components/ui/icon';

const ProtocoleStoreKey = 'protocoles_data';
type ProtocoleItem = {
  name: string
  thumbnail: `https://${string}.jpg` | `https://${string}.png`
  url: PdfSourceUrl
  version: number
  edition: string
}
export interface ProtocoleToolProps { }

export const ProtocoleTool: React.FC<ProtocoleToolProps> = ({ }) => {
  const [protocolList, setProtocolList] = useState<
    ProtocoleItem[]
  >([]);
  const toast = useToast();
  const [newVersionAvailable, setNewVersionAvailable] =
    useState<boolean>(false);
  const { downloadFileWithCache, downloadTempFile } = useDownloadHelpers({
    enableNotification: false,
    enableToast: true,
  });


  const loadFormString = (jsonData: string) => {
    const data = JSON.parse(jsonData);
    setProtocolList(data);
  };
  const downloadProtocole = async () => {
    const fileUri = await downloadFileWithCache(
      CORE_CONFIG.protocolesUrl,
      true
    );
    if (fileUri) {
      const readFile = await FileSystem.readAsStringAsync(fileUri, {
        encoding: 'utf8',
      });
      await AsyncStorage.setItem(ProtocoleStoreKey, readFile);

      loadFormString(readFile);
      setNewVersionAvailable(false);
    } else {
      // Le DownloadManager gère déjà le toast d'erreur réseau
      // Afficher seulement un toast spécifique au contexte des protocoles
      toast.show(
        'Error',
        'Téléchargement des protocoles',
        'Impossible de récupérer les protocoles. Réessayez plus tard.'
      );
    }
  };
  useEffect(() => {
    const checkNewVersionAsync = async (storeData: string) => {
      const readFile = await downloadTempFile(CORE_CONFIG.protocolesUrl);
      if (readFile && readFile != storeData) {
        setNewVersionAvailable(true);
      }
    };
    const loadProtocoleList = async () => {
      const storeData = await AsyncStorage.getItem(ProtocoleStoreKey);
      if (storeData) {
        loadFormString(storeData);
        await checkNewVersionAsync(storeData);
      } else {
        await downloadProtocole();
      }
    };

    loadProtocoleList();
  }, []);

  useEffect(() => {
    if (newVersionAvailable)
      ToastAndroid.show(
        'Une nouvelle version du protocole est disponible. Vous pouvez le télécharger en cliquant sur le bouton a droite.',
        5000
      );
  }, [newVersionAvailable]);
  return (
    <React.Fragment>
      <ProtocleToolList data={protocolList} />
      {newVersionAvailable && (
        <Fab
          placement="bottom right"
          className="h-12 w-12 bg-primary-c_light"
          onPress={downloadProtocole}
        >
          <View className="absolute right-1 top-1 h-2 w-2 animate-ping rounded-full bg-red-500" />
          <FabIcon as={ArrowDownCircle} className="h-6 w-6 text-white" />
        </Fab>
      )}
    </React.Fragment>
  );
};

export interface ProtocoleToolListProps {
  data: ProtocoleItem[];
}
export const ProtocleToolList: React.FC<ProtocoleToolListProps> = React.memo(
  ({ data }) => {
    const renderItem = useCallback(({ index, item }: ListRenderItemInfo<ProtocoleItem>) => {
      return <ProtocoleToolCard data={item} />
    }, [])
    return (
      <VStack className="flex-1 bg-background-primary pt-4">
        <FlatList
          contentContainerClassName="gap-4 pt-4 px-2 pb-12"
          data={data}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
        />
      </VStack>
    );
  }
);
export interface ProtocoleToolCardProps {
  data: ProtocoleItem;
}
export const ProtocoleToolCard: React.FC<ProtocoleToolCardProps> = React.memo(
  ({ data }) => {
    return (
      <CardPressEffect
        onPress={() => {
          router.navigate({
            pathname: '/pdf_viewer/[uri_or_url]',
            params: {
              uri_or_url: data.url,
              name: data.name,
            },
          });
        }}
        onLongPress={() => {
          router.navigate({
            pathname: '/pdf_viewer/[uri_or_url]',
            params: {
              uri_or_url: data.url,
              name: data.name,
              forceDownload: 'yes',
            },
          });
        }}
      >
        <React.Fragment>
          <VStack className="rounded-lg bg-background-secondary overflow-hidden">
            <VStack className='w-full'>
              <Image className='h-96 w-auto' resizeMode='stretch' source={{
                uri: data.thumbnail
              }} alt={data.name} />
            </VStack>
            <VStack className='px-4 py-2'>
              <HStack className='pb-2'>
                <Text className="font-h4 text-sm font-medium text-typography-primary">
                  {data.name}
                </Text>
              </HStack>
              <HStack className="items-center gap-3">
                <HStack className='items-center gap-1'>
                  <Icon as={Calendar} className='h-3 w-3 text-typography-primary_light ' />
                  <Text className='text-typography-primary_light font-medium font-h4 text-xs'>
                    {data.edition}
                  </Text>
                </HStack>
                <HStack className='items-center gap-1'>
                  <Icon as={Tag} className='h-3 w-3 text-typography-primary_light ' />
                  <Text className='text-typography-primary_light font-medium font-h4 text-xs'>
                    v{data.version}
                  </Text>
                </HStack>
              </HStack>
            </VStack>

          </VStack>
        </React.Fragment>
      </CardPressEffect>
    );
  }
);
