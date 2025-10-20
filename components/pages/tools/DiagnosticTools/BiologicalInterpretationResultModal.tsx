import { FadeInCardY } from '@/components/custom/motion';
import { BiologicalAnalysisInterpretationDto } from '@/core/evaluation';

import React, { useState } from 'react';
import { BiologicalInterpretationResults } from './BiologicalInterpretationResults';
import { Button, ButtonIcon } from '@/components/ui/button';
import { Save } from 'lucide-react-native';
import { Alert } from 'react-native';
import { BiologicalInterpretationSavingLabelModal } from './next/BiologicalInterpretationSavedLabelModal';
import { BottomSheetModal } from '@/components/custom';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';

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
        snapPoints={['50%', '70%', '85%']}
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
        <BottomSheetScrollView showsVerticalScrollIndicator={false}>
          {results && (
            <FadeInCardY delayNumber={3}>
              <BiologicalInterpretationResults results={results} />
            </FadeInCardY>
          )}
        </BottomSheetScrollView>
      </BottomSheetModal>
      <BiologicalInterpretationSavingLabelModal
        isOpen={showSaveModal}
        onClose={handleSaveConfirm}
      />
    </React.Fragment>
  );
};
