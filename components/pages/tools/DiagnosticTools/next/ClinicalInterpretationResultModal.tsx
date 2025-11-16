import { BottomSheetModal } from '@/components/custom';
import { Button, ButtonIcon } from '@/components/ui/button';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { NextClinicalDtos } from '@/core/evaluation';
import { BottomSheetView } from '@gorhom/bottom-sheet';
import { Save } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert } from 'react-native';
import { ClinicalAnalysisResultSession } from './NutritionalAssementResult/ClinicalAnalysisResultSession';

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

        <BottomSheetView >
          <VStack className="h-full flex-1">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <VStack>
                <Text className="font-h4 text-sm font-medium text-typography-primary">
                  Analyse Clinique
                </Text>
                <Text className="font-body text-xs text-typography-primary_light">
                  Signes détectés lors de l'examen
                </Text>
              </VStack>
            </HStack>
            <ClinicalAnalysisResultSession
              data={results.map(result => ({
                clinicalSign: result.signCode,
                recommendedTests: result.recommendedTests,
                suspectedNutrients: result.suspectedNutrients,
              }))}
            />
          </VStack>
        </BottomSheetView>

      </BottomSheetModal>
    </React.Fragment>
  );
};
