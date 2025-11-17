import { FadeInCardY } from '@/components/custom/motion';
import { BottomSheetDragIndicator } from '@/components/ui/bottomsheet';
import { VStack } from '@/components/ui/vstack';
import { useUI } from '@/src/context';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import React, { useState, useRef } from 'react';
import colors from 'tailwindcss/colors';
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
  const { colorMode } = useUI();
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  React.useEffect(() => {
    if (isVisible) {
      bottomSheetModalRef.current?.present();
    } else {
      bottomSheetModalRef.current?.close();
    }
  }, [isVisible]);

  return (
    <BottomSheetModal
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
      snapPoints={['50%', '70%', '85%']}
      ref={bottomSheetModalRef}
      handleIndicatorStyle={{
        backgroundColor:
          colorMode === 'light' ? colors.gray['300'] : colors.gray['500'],
      }}
      handleComponent={props => <BottomSheetDragIndicator {...props} />}
      backgroundComponent={props => {
        return (
          <VStack
            {...props}
            className="rounded-3xl bg-background-secondary"
          ></VStack>
        );
      }}
      backdropComponent={props => (
        <BottomSheetBackdrop
          {...props}
          opacity={0.5}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
        />
      )}
      enableDynamicSizing={false}
      enableContentPanningGesture={false}
      detached={false}
      bottomInset={0}
    >
      <BottomSheetScrollView showsVerticalScrollIndicator={false}>
        {results && (
          <FadeInCardY delayNumber={3}>
            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              <VStack>
                         <VStack className="px-4  py-4">
                           <Heading className="font-h4 text-lg font-medium text-typography-primary">
                             Résultats d'évalutation
                           </Heading>
                           <Text className="font-body text-xs font-normal text-typography-primary_light">
                             Analyse complète anthropométrique, clinique et biologique
                           </Text>
                         </VStack>
             
                         <GlobalDiagnosticSession data={results.globalDiagnostics} />
                         <GrowthIndicatorValueSession data={results.growthIndicatorValues} />
                         <ClinicalAnalysisResultSession data={results.clinicalAnalysis} />
                         <BiologicalAnalysisResultSession data={results.biologicalInterpretation} />
                       </VStack>
            </ScrollView>
          </FadeInCardY>
        )}
      </BottomSheetScrollView>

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
