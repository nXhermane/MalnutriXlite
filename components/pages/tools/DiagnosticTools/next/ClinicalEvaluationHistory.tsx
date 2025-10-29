import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, Text } from 'react-native';
import { VStack } from '@/components/ui/vstack';
import { useDispatch, useSelector } from 'react-redux';
import {
  ClinicalEvaluationResultDataType,
  deleteClinicalEvaluationResult,
} from '@/src/store/clinicalEvaluationResultStore';
import { RootState } from '@/src/store';
import { ClinicalEvaluationHistoryItem } from './ClinicalEvaluationHistoryItem';
import { NextClinicalDtos } from '@/core/evaluation';
import { ClinicalInterpretationResultModal } from './ClinicalInterpretationResultModal';
import { FadeInCardX } from '@/components/custom/motion';
import { HStack } from '@/components/ui/hstack';
import { useToast, useUI } from '@/src/context';
import { Button, ButtonText } from '@/components/ui/button';
import { FakeBlur } from '@/components/custom';
import { useExportClinicalEvaluationResultToXlsx } from '@/src/hooks/pages/tools/useExportClinicalEvaluationResultToXlsx';

export const ClinicalEvaluationHistory = () => {
  const { colorMode } = useUI();
  const toast = useToast();
  const savedResults = useSelector<
    RootState,
    ClinicalEvaluationResultDataType[]
  >((state: RootState) => state.clinicalEvaluationResultReducer.histories);
  const dispatch = useDispatch();
  const exportHistoryToXlsx = useExportClinicalEvaluationResultToXlsx();

  const deleteResult = useCallback((id: string) => {
    dispatch(deleteClinicalEvaluationResult({ id }));
  }, []);

  const deleteAllHandler = useCallback(
    (results: ClinicalEvaluationResultDataType[]) => {
      Alert.alert(
        "Suppression de l'historique",
        'Cette action effacera définitivement tous les résultats enregistrés. Voulez-vous continuer ?',
        [
          {
            text: 'Oui',
            onPress() {
              results.forEach(result => deleteResult(result.id));
            },
            isPreferred: true,
            style: 'default',
          },
          {
            text: 'Non',
            style: 'destructive',
            onPress: () => {
              return void 0;
            },
          },
        ]
      );
    },
    []
  );

  const [clinicalEvaluationResult, setClinicalEvaluationResult] = useState<
    NextClinicalDtos.ClinicalNutritionalAnalysisDto[] | null
  >(null);
  const [currentTitle, setCurrentTitle] = useState<string | null>(null);
  const [showResultModal, setShowResultModal] = useState<boolean>(false);

  if (!savedResults || savedResults.length === 0) {
    return (
      <VStack className="flex-1 items-center justify-center bg-background-primary p-8">
        <Text className="text-center font-body text-xs text-typography-primary_light">
          Aucun résultat sauvegardé pour le moment.
        </Text>
        <Text className="mt-2 text-center font-body text-xs text-typography-primary_light">
          Effectuez une évaluation et sauvegardez-la pour la voir apparaître
          ici.
        </Text>
      </VStack>
    );
  }

  return (
    <React.Fragment>
      <ScrollView
        showsVerticalScrollIndicator={false}
        className="bg-background-primary"
        contentContainerClassName="flex-1"
      >
        <VStack className="h-full gap-4 p-4">
          {savedResults.map((item, index) => (
            <FadeInCardX key={index} delayNumber={index * 3}>
              <ClinicalEvaluationHistoryItem
                item={item}
                onDelete={() => {
                  deleteResult(item.id);
                  setShowResultModal(false);
                  setClinicalEvaluationResult(null);
                  setCurrentTitle(null);
                }}
                onView={() => {
                  setClinicalEvaluationResult(item.interpretationResults);
                  setCurrentTitle(`Résultat stocké de ${item.name}`);
                  setShowResultModal(true);
                }}
              />
            </FadeInCardX>
          ))}
        </VStack>
      </ScrollView>

      <HStack className="absolute bottom-0 w-full overflow-hidden rounded-xl">
        <FakeBlur className="w-full flex-row gap-3 px-4 py-4">
          <Button
            className={`flex-grow rounded-xl border-red-500`}
            variant="outline"
            onPress={() => {
              deleteAllHandler(savedResults);
            }}
          >
            <ButtonText className={`font-h4 text-sm font-medium text-red-500`}>
              Supprimer tout
            </ButtonText>
          </Button>
          <Button
            className={`flex-grow rounded-xl bg-primary-c_light`}
            onPress={async () => {
              const result = await exportHistoryToXlsx(savedResults);
              if (result === null)
                toast.show(
                  'Error',
                  "Erreur lors de l'exportation",
                  'Veuillez vérifier si vous êtes connecté à internet et réessayez.'
                );
            }}
          >
            <ButtonText className={`font-h4 text-sm font-medium text-white`}>
              Exporter tout
            </ButtonText>
          </Button>
        </FakeBlur>
      </HStack>
      <ClinicalInterpretationResultModal
        isVisible={showResultModal}
        onClose={() => {
          setShowResultModal(false);
          setClinicalEvaluationResult(null);
        }}
        results={clinicalEvaluationResult || []}
      />
    </React.Fragment>
  );
};
