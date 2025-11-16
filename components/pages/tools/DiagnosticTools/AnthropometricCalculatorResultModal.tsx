import { BottomSheetModal } from '@/components/custom';
import { FadeInCardX } from '@/components/custom/motion';
import { Button, ButtonIcon } from '@/components/ui/button';
import { GrowthIndicatorValueDto } from '@/core/evaluation';
import {
    BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { Save } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert } from 'react-native';
import { GrowthIndicatorValueSession } from './next/NutritionalAssementResult/GrowthIndicatorValueSession';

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
        {results && (
          <FadeInCardX delayNumber={3}>
            <GrowthIndicatorValueSession data={results} />
            {/* <AnthropometricCalculatorResult title={title} results={results} /> */}
          </FadeInCardX>
        )}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
};
