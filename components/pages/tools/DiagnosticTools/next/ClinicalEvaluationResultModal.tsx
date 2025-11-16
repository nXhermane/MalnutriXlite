import { BottomSheetModal } from '@/components/custom';
import React, { memo, useState } from 'react';
import { Button, ButtonIcon } from '@/components/ui/button';
import { Save } from 'lucide-react-native';
import { Alert } from 'react-native';
import { NextClinicalDtos } from '@/core/evaluation';
import { ClinicalEvaluationResult } from '../ClinicalEvaluationResult';
import { BottomSheetView } from '@gorhom/bottom-sheet';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';

export interface ClinicalEvaluationResultModalProps {
  data?: NextClinicalDtos.ClinicalNutritionalAnalysisDto[];
  isVisible: boolean;
  onClose: () => void;
  onSave?: () => void;
  title?: string;
}

export const ClinicalEvaluationResultModal: React.NamedExoticComponent<ClinicalEvaluationResultModalProps> =
  memo<ClinicalEvaluationResultModalProps>(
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
                <ClinicalEvaluationResult results={data as any} />
              </VStack>
            </BottomSheetView>

          </BottomSheetModal>
        </React.Fragment>
      );
    }
  );
