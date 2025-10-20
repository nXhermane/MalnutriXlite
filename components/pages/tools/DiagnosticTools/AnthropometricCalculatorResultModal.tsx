import { FadeInCardX, FadeInCardY } from '@/components/custom/motion';
import { BottomSheetDragIndicator } from '@/components/ui/bottomsheet';
import { VStack } from '@/components/ui/vstack';
import { GrowthIndicatorValueDto } from '@/core/evaluation';
import { useUI } from '@/src/context';
import React, { useState, useRef } from 'react';
import colors from 'tailwindcss/colors';
import { AnthropometricCalculatorResult } from './AnthropometricCalculatorResult';
import { Button, ButtonIcon } from '@/components/ui/button';
import { Save } from 'lucide-react-native';
import { Alert } from 'react-native';
import { BottomSheetModal } from '@/components/custom';
import {
  BottomSheetModalProvider,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';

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
        snapPoints={['60%', '85%']}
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
              <AnthropometricCalculatorResult title={title} results={results} />
            </FadeInCardX>
          )}
        </BottomSheetScrollView>
      </BottomSheetModal>
  );
};
