import { usePediatricApp } from '@/adapter';
import {
  DynamicFormGenerator,
  FakeBlur,
  FormButton,
  FormHandler,
} from '@/components/custom';
import { Badge, BadgeText } from '@/components/ui/badge';
import {
  Button,
  ButtonIcon,
  ButtonSpinner,
  ButtonText,
} from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import {
  AnthroSystemCodes,
  BiochemicalReferenceDto,
  BiologicalAnalysisInterpretationDto,
} from '@/core/evaluation';
import { BIOLOGICAL_DEFAULT_TEMPLATE } from '@/src/constants/ui';
import { useToast } from '@/src/context';
import {
  useBiologicalFieldSelector,
  useBiologicalInterpretationFormManager,
  useBiochemicalReference,
  useForm,
} from '@/src/hooks';
import {
  Check,
  Microscope,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { BiologicalInterpretationBiomakerSelectorModal } from './BiologicalInterpretationBiomakerSelectorModal';
import { BiologicalInterpretationResultModal } from './BiologicalInterpretationResultModal';
import { DiagnosticIntroModal } from './next/DiagnosticIntroModal';
import { useDispatch } from 'react-redux';
import { addBiologicalInterpretationResult } from '@/src/store/biologicalInterpretationResultStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface BiologicalInterpretationPanelProps {
  biochemicalDtos?: BiochemicalReferenceDto[];
}

export const BiologicalInterpretationPanel: React.FC<
  BiologicalInterpretationPanelProps
> = ({ biochemicalDtos }) => {
  const toast = useToast();
  const dispatch = useDispatch();
  const { data: biochemicalData } = useBiochemicalReference();
  const {
    evaluationServices: { biologicalAnalysis },
  } = usePediatricApp();
  const [showSelectionModal, setShowSelectionModal] = useState<boolean>(false);

  // Utilisation du nouveau hook pour cohérence avec ClinicalEvaluationPanel
  const {
    selectedFields: selectedBioMarker,
    toggleField,
    resetToDefault,
    clearAll,
    isLoading: selectorLoading,
    error: selectorError,
    totalSelected,
  } = useBiologicalFieldSelector();

  const { formSchema, zodValidation } = useBiologicalInterpretationFormManager(
    (biochemicalDtos || biochemicalData)?.filter(field =>
      selectedBioMarker.includes(field.code)
    ),
    true
  );
  const [biologicalInterpretationResults, setBiologicalInterpretationResults] =
    useState<BiologicalAnalysisInterpretationDto[]>([]);
  const [showResultModal, setShowResultModal] = useState<boolean>(false);
  const [patientData, setPatientData] = useState<any>(null);
  const [biomarkerValues, setBiomarkerValues] = useState<Record<string, any>>(
    {}
  );
  const [showIntroModal, setShowIntroModal] = useState<boolean>(false);

  const { formRef, handleSubmit, onError, onSubmit, onSucess, reset } = useForm(
    {
      submitFn: async data => {
        const { age, sex, ...biologicalTestValues } = data;
        const context = {
          [AnthroSystemCodes.AGE_IN_DAY]: age[AnthroSystemCodes.AGE_IN_DAY],
          [AnthroSystemCodes.AGE_IN_MONTH]: age[AnthroSystemCodes.AGE_IN_MONTH],
          sex,
        };
        setPatientData(context);
        setBiomarkerValues(biologicalTestValues);
        const results = await biologicalAnalysis.makeInterpretation({
          ...context,
          biologicalTestResults: Object.values(biologicalTestValues),
        });
        if ('data' in results) {
          setBiologicalInterpretationResults(results.data);
          setShowResultModal(true);
        } else {
          throw new Error(JSON.parse(results.content));
        }
      },
    }
  );
  // Check if intro modal should be shown
  useEffect(() => {
    const checkIntroModal = async () => {
      try {
        const dontShow = await AsyncStorage.getItem(
          'biological_interpretation_intro_shown'
        );
        if (!dontShow) {
          setShowIntroModal(true);
        }
      } catch (error) {
        console.error('Error checking intro modal preference:', error);
      }
    };
    checkIntroModal();
  }, []);

  const handleIntroModalClose = async (dontShowAgain: boolean) => {
    setShowIntroModal(false);
    if (dontShowAgain) {
      try {
        await AsyncStorage.setItem(
          'biological_interpretation_intro_shown',
          'true'
        );
      } catch (error) {
        console.error('Error saving intro modal preference:', error);
      }
    }
  };

  return (
    <React.Fragment>
      <KeyboardAwareScrollView
        className="w-full flex-1 bg-background-primary"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{}}
        keyboardShouldPersistTaps="handled"
      >
        <VStack className="gap-v-3 bg-background-primary px-4 pb-3 pt-3">
          <HStack className="w-full items-center justify-between rounded-xl bg-background-secondary p-3">
            <VStack className="flex-1">
              <HStack className="mb-1 items-center justify-between gap-10">
                <Heading className="font-h4 text-lg font-medium text-typography-primary">
                  Évaluation biologique
                </Heading>
                {selectedBioMarker.length ===
                  BIOLOGICAL_DEFAULT_TEMPLATE.length && (
                  <Badge className="right-0 rounded-xl bg-green-100">
                    <BadgeText className="text-2xs text-green-700">
                      Recommandée
                    </BadgeText>
                  </Badge>
                )}
              </HStack>
              <Text className="mb-1 font-body text-xs font-normal text-typography-primary_light">
                6 biomarqueurs essentiels pré-sélectionnés pour l'évaluation
                nutritionnelle.
              </Text>
              <Text className="font-body text-xs font-medium text-primary-c_light">
                {totalSelected} biomarqueur(s) sélectionné(s)
              </Text>
            </VStack>
            <Button
              className="ml-3 h-fit rounded-full bg-primary-c_light p-0 px-2 py-2"
              onPress={() => setShowSelectionModal(true)}
            >
              <ButtonIcon as={Plus} className="h-5 w-5 text-white" />
            </Button>
          </HStack>
          <HStack className="items-center justify-between rounded-xl bg-background-secondary px-4 py-2">
            <Button
              variant="outline"
              size="sm"
              className="mr-2 flex-1 rounded-xl"
              onPress={resetToDefault}
              isDisabled={
                selectedBioMarker.length ===
                  BIOLOGICAL_DEFAULT_TEMPLATE.length &&
                BIOLOGICAL_DEFAULT_TEMPLATE.every(field =>
                  selectedBioMarker.includes(field)
                )
              }
            >
              <ButtonIcon as={RotateCcw} className="text-primary-c_light" />
              <ButtonText className="font-body text-xs text-primary-c_light">
                Réinitialiser
              </ButtonText>
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="ml-2 flex-1 rounded-xl"
              onPress={clearAll}
              isDisabled={selectedBioMarker.length === 0}
            >
              <ButtonIcon as={Trash2} className="text-red-500" />
              <ButtonText className="font-body text-xs text-red-500">
                Tout vider
              </ButtonText>
            </Button>
          </HStack>
        </VStack>

        <VStack className="px-4 pb-16">
          <ScrollView
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          >
            <DynamicFormGenerator
              schema={formSchema}
              zodSchema={zodValidation}
              ref={formRef}
              className="p-0 px-0"
            />
          </ScrollView>
        </VStack>
      </KeyboardAwareScrollView>
      <HStack className="absolute bottom-0 left-0 right-0 z-10 bg-background-primary py-v-2">
        <FakeBlur className="w-full px-4 py-v-2">
          <FormButton
            onSubmit={onSubmit}
            onSucess={onSucess}
            onError={onError}
            handleSubmit={handleSubmit}
            leftIcon="Microscope"
          >
            Interpreter
          </FormButton>
        </FakeBlur>
      </HStack>

      <BiologicalInterpretationBiomakerSelectorModal
        biomarkers={(biochemicalDtos || biochemicalData) ?? []}
        isVisible={showSelectionModal}
        onClose={() => setShowSelectionModal(false)}
        selectedBiomarkers={selectedBioMarker}
        onSelect={toggleField}
      />
      <BiologicalInterpretationResultModal
        isVisible={showResultModal}
        results={biologicalInterpretationResults}
        onClose={() => setShowResultModal(false)}
        onSave={label => {
          if (patientData && biomarkerValues) {
            dispatch(
              addBiologicalInterpretationResult({
                name: label,
                usedData: {
                  patientInfo: patientData,
                  selectedBiomarkers: selectedBioMarker,
                  biomarkerValues: biomarkerValues,
                },
                result: biologicalInterpretationResults,
              })
            );
            toast.show(
              'Success',
              'Résultat sauvegardé',
              "Le résultat a été ajouté à l'historique."
            );
            setShowResultModal(false);
          }
        }}
      />

      <DiagnosticIntroModal
        isVisible={showIntroModal}
        onClose={() => setShowIntroModal(false)}
        title="Interprétation Biologique"
        description="Analysez les marqueurs biologiques de vos patients pour évaluer leur état nutritionnel. Sélectionnez les biomarqueurs pertinents et saisissez leurs valeurs pour obtenir une interprétation complète basée sur les normes médicales."
        onDontShowAgain={handleIntroModalClose}
      />
    </React.Fragment>
  );
};
