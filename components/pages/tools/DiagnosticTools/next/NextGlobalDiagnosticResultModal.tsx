import { FadeInCardY } from '@/components/custom/motion';
import { VStack } from '@/components/ui/vstack';
import {

  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import React, { useState } from 'react';
import { Button, ButtonIcon } from '@/components/ui/button';
import { Save } from 'lucide-react-native';
import { Alert } from 'react-native';
import { ScrollView } from 'react-native';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { GlobalDiagnosticSession } from './NutritionalAssementResult';
import { GrowthIndicatorValueSession } from './NutritionalAssementResult/GrowthIndicatorValueSession';
import { BiologicalAnalysisResultSession } from './NutritionalAssementResult/BiologicalAnalysisResultSession';
import { ClinicalAnalysisResultSession } from './NutritionalAssementResult/ClinicalAnalysisResultSession';
import { BottomSheetModal, Loading } from '@/components/custom';

interface NextGlobalDiagnosticResultModalProps {
  title?: string;
  isVisible: boolean;
  results: any;
  onClose: () => void;
  onSave?: () => void;
}

export const NextGlobalDiagnosticResultModal: React.FC<
  NextGlobalDiagnosticResultModalProps
> = ({ isVisible, results, onClose, onSave, title }) => {

  const [isSaved, setIsSaved] = useState<boolean>(false);


  return (
    <BottomSheetModal
      isVisible={isVisible}
      onDismiss={() => {
        if (onSave && !isSaved) {
          Alert.alert(
            'Attention!',
            'Voulez vous sauvegarder le résultat du diagnostic ? Sinon vous les perdrez.',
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
      snapPoints={['85%']}
    >

      <VStack className="px-4  py-4">
        <Heading className="font-h4 text-lg font-medium text-typography-primary">
          Résultats d'évalutation
        </Heading>
        <Text className="font-body text-xs font-normal text-typography-primary_light">
          Analyse complète anthropométrique, clinique et biologique
        </Text>
      </VStack>
      {results ? (
        <BottomSheetScrollView showsVerticalScrollIndicator={false}    contentContainerClassName="pb-12" >
          <GlobalDiagnosticSession data={results.globalDiagnostics} />
          <GrowthIndicatorValueSession data={results.growthIndicatorValues} />
          <ClinicalAnalysisResultSession data={results.clinicalAnalysis} />
          <BiologicalAnalysisResultSession data={results.biologicalInterpretation} />
        </BottomSheetScrollView>



      ) : <Loading />}

      {onSave && (
        <Button
          className="absolute right-4 top-3 rounded-full bg-primary-c_light p-3"
          onPress={() => {
            onSave();
            setIsSaved(true);
          }}
        >
          <ButtonIcon as={Save} className="text-white" />
        </Button>
      )}
    </BottomSheetModal>
  );
};
