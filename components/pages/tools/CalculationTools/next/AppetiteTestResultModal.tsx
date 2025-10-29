import { BottomSheetModal, Loading } from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { AppetiteTestResultDto } from '@/core/nutrition_care';

import React, { memo, useState } from 'react';
import { Divider } from '@/components/ui/divider';
import { Button, ButtonIcon } from '@/components/ui/button';
import { Save } from 'lucide-react-native';
import { Alert } from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';

export interface AppetiteTestResultModalProps {
  data?: AppetiteTestResultDto;
  isVisible: boolean;
  onClose: () => void;
  onSave?: () => void;
  title?: string;
}

export interface AppetiteTestResultProps {
  data?: AppetiteTestResultDto;
}

export const AppetiteTestResultModal: React.NamedExoticComponent<AppetiteTestResultModalProps> =
  memo<AppetiteTestResultModalProps>(
    ({ data, isVisible, onClose, onSave, title }) => {
      const [isSaved, setIsSaved] = useState<boolean>(false);

      return (
        <React.Fragment>
          <BottomSheetModal
            isVisible={isVisible}
            onClose={() => {
              if (onSave && !isSaved) {
                Alert.alert(
                  'Attention!',
                  'Voulez vous sauvegarder le résultat du test ? Sinon vous les perdrez.',
                  [
                    {
                      text: 'Oui',
                      onPress: async () => {
                        onSave();
                      },
                      isPreferred: true,
                    },
                    {
                      text: 'Non',
                      onPress: () => {
                        onClose();
                      },
                    },
                  ]
                );
              } else onClose();
            }}
            snapPoints={['25%']}
            customComponentOnHandler={
              onSave && (
                <Button
                  className="absolute -top-4 right-4 rounded-full bg-primary-c_light p-3"
                  onPress={() => {
                    onSave();
                    setIsSaved(true);
                  }}
                >
                  <ButtonIcon as={Save} className="text-white" />
                </Button>
              )
            }
          >
            <BottomSheetScrollView showsVerticalScrollIndicator={false}>
              <AppetiteTestResult data={data} />
            </BottomSheetScrollView>
          </BottomSheetModal>
        </React.Fragment>
      );
    }
  );

export const AppetiteTestResult: React.NamedExoticComponent<AppetiteTestResultProps> =
  memo<AppetiteTestResultProps>(({ data }) => {
    if (!data) {
      return <Loading />;
    }

    const getResultText = (result: string) => {
      switch (result) {
        case 'Positive':
          return 'Bon';
        case 'Negative':
          return 'Faible';
        default:
          return 'Non Valid';
      }
    };

    const getResultColor = (result: string) => {
      switch (result) {
        case 'Positive':
          return 'text-green-500';
        case 'Negative':
          return 'text-red-500';
        default:
          return 'text-blue-500';
      }
    };

    return (
      <React.Fragment>
        <VStack className="h-full w-full flex-1 p-4">
          <HStack className="justify-center pb-v-4">
            <Text className="font-h2 text-lg font-medium text-primary-c_light">
              Résultat du Test d'Appétit
            </Text>
          </HStack>
          <Divider className="mb-3 h-[1px] w-full" />
          <VStack className="gap-v-3">
            <VStack className="rounded-xl border-[0.6px] border-primary-border/10 bg-background-primary p-4">
              <Text className="mb-2 font-body text-sm font-normal text-typography-primary_light">
                Résultat du test
              </Text>
              <HStack className="justify-center py-v-1">
                <Text
                  className={`font-h4 text-base font-medium ${getResultColor(data.result)}`}
                >
                  {getResultText(data.result)}
                </Text>
              </HStack>
            </VStack>
          </VStack>
        </VStack>
      </React.Fragment>
    );
  });
