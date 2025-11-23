import { BiologicalAnalysisInterpretationDto } from '@/core/evaluation';
import { BottomSheetModal } from '@/components/custom';
import { Button, ButtonIcon } from '@/components/ui/button';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { BottomSheetView } from '@gorhom/bottom-sheet';
import { Save } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert } from 'react-native';
import { BiologicalInterpretationSavingLabelModal } from './next/BiologicalInterpretationSavedLabelModal';
import { BiologicalAnalysisResultSession } from './next/NutritionalAssementResult/BiologicalAnalysisResultSession';

export interface BiologicalInterpretationResultModalProps {
  title?: string;
  isVisible: boolean;
  results: BiologicalAnalysisInterpretationDto[];
  onClose: () => void;
  onSave?: (label: string) => void;
}

export const BiologicalInterpretationResultModal: React.FC<
  BiologicalInterpretationResultModalProps
> = ({ isVisible, onClose, results, title, onSave }) => {
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);

  const handleSave = () => {
    setShowSaveModal(true);
  };

  const handleSaveConfirm = (labelData: { label: string } | null) => {
    setShowSaveModal(false);
    if (labelData && onSave) {
      onSave(labelData.label);
      setIsSaved(true);
    }
  };

  return (
    <React.Fragment>
      <BottomSheetModal
        isVisible={isVisible}
        onClose={() => {
          if (onSave && !isSaved) {
            Alert.alert(
              'Attention!',
              "Voulez vous sauvegarder le résultat de l'interprétation ? Sinon vous les perdrez.",
              [
                {
                  text: 'Oui',
                  onPress: handleSave,
                  isPreferred: true,
                },
                {
                  text: 'Non',
                  onPress: () => onClose(),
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
              onPress={handleSave}
            >
              <ButtonIcon as={Save} className="text-white" />
            </Button>
          )
        }
      >
        <BottomSheetView>
          <VStack className="h-full flex-1 pb-8">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <VStack>
                <Text className="font-h4 text-sm font-medium text-typography-primary">
                  Analyses Biologiques
                </Text>
                <Text className="font-body text-xs text-typography-primary_light">
                  Interprétation des résultats de l'analyse
                </Text>
              </VStack>
            </HStack>
            <BiologicalAnalysisResultSession data={results} />

          </VStack>
        </BottomSheetView>

      </BottomSheetModal>
      <BiologicalInterpretationSavingLabelModal
        isOpen={showSaveModal}
        onClose={handleSaveConfirm}
      />
    </React.Fragment>
  );
};
