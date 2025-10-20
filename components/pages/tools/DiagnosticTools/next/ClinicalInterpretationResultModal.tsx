import React, { useState } from 'react';
import { ClinicalEvaluationResult } from '../ClinicalEvaluationResult';
import { NextClinicalDtos } from '@/core/evaluation';
import { Alert } from 'react-native';
import { Button, ButtonIcon } from '@/components/ui/button';
import { Save } from 'lucide-react-native';
import { BottomSheetModal } from '@/components/custom';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';

export interface IClinicalInterpretationResultProps {
  isVisible: boolean;
  results: NextClinicalDtos.ClinicalNutritionalAnalysisDto[];
  onClose: () => void;
  onSave?: () => void;
  title?: string;
}
export const ClinicalInterpretationResultModal: React.FC<
  IClinicalInterpretationResultProps
> = ({ isVisible, onClose, results, onSave, title }) => {
  const [isSaved, setIsSaved] = useState<boolean>(false);

  return (
    <React.Fragment>
      <BottomSheetModal
        isVisible={isVisible}
        onClose={() => {
          if (onSave && !isSaved) {
            Alert.alert(
              'Attention!',
              "Voulez vous sauvegarder les résultats de l'évaluation ? Sinon ils seront perdus.",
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
        snapPoints={['50%', '70%', '85%']}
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
          <ClinicalEvaluationResult
            results={results.map(result => ({
              clinicalSign: result.signCode,
              recommendedTests: result.recommendedTests,
              suspectedNutrients: result.suspectedNutrients,
            }))}
          />
        </BottomSheetScrollView>
      </BottomSheetModal>
    </React.Fragment>
  );
};
