import { BottomSheetModal, Loading } from '@/components/custom';
import { FadeInCardY } from '@/components/custom/motion';
import { Button, ButtonIcon } from '@/components/ui/button';
import { GrowthIndicatorValueDto } from '@/core/evaluation';
import {
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { Save } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert } from 'react-native';
import { GrowthIndicatorValueSession } from './next/NutritionalAssementResult/GrowthIndicatorValueSession';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';

interface AnthropometricCalculatorResultModalProps {
  title?: string;
  isVisible: boolean;
  results: GrowthIndicatorValueDto[] | null;
  onClose: () => void;
  onSave?: () => void;
}

export const AnthropometricCalculatorResultModal: React.FC<
  AnthropometricCalculatorResultModalProps
> = ({ isVisible, results, onClose, onSave, title }) => {
  const [isSaved, setIsSaved] = useState<boolean>(false);

  return (
    <BottomSheetModal
      isVisible={isVisible}
      onClose={() => {
        if (onSave && !isSaved) {
          Alert.alert(
            'Attention!',
            'Voulez vous sauvegarder le resultat du calcul ? Sinon vous les perdrez.',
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
      enableDynamicSizing={true}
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
        <VStack className='w-full flex-1'>
          <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
            <VStack>
              <Text className="font-h4 text-sm font-medium text-typography-primary">
                Résultats d'évalutation anthropométrique
              </Text>
            </VStack>
          </HStack>

          {results ? (
            <FadeInCardY delayNumber={3}>
              <GrowthIndicatorValueSession data={results} />
            </FadeInCardY>
          ) : (<Loading />)}
        </VStack>

      </BottomSheetScrollView>
    </BottomSheetModal>
  );
};
