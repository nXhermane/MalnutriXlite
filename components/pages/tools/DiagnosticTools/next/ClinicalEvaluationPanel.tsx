import { usePediatricApp } from '@/adapter';
import {
  DynamicFormGenerator,
  FakeBlur,
  FormButton,
  Loading,
} from '@/components/custom';
import { Badge, BadgeText } from '@/components/ui/badge';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AnthroSystemCodes, NextClinicalDtos } from '@/core/evaluation';
import { ClinicalEvaluationResultDto } from '@/core/evaluation/application/dtos/next/clinical';
import { CLINICAL_DEFAULT_TEMPLATE } from '@/src/constants/ui';
import { useClinicalFieldSelector, useDataFields, useForm } from '@/src/hooks';
import { useDataFieldForm } from '@/src/hooks/app/useDataFieldForm';
import { Plus, RotateCcw, Trash2 } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { ClinicalDataFieldSelectorModal } from './ClinicalDataFieldSelectorModal';
import { ClinicalInterpretationResultModal } from './ClinicalInterpretationResultModal';
import { ClinicalEvaluationSavingLabelModal } from './ClinicalEvaluationSavedLabelModal';
import { useDispatch } from 'react-redux';
import { addClinicalEvaluationResult } from '@/src/store/clinicalEvaluationResultStore';
import { Sex } from '@/core/shared';

export interface ClinicalEvaluationPanelProps {}

export const ClinicalEvaluationPanel: React.FC<
  ClinicalEvaluationPanelProps
> = () => {
  const {
    evaluationServices: { nextClinicalAnalysis },
  } = usePediatricApp();
  const { data, onLoading, error: loadingError, reload } = useDataFields();
  const {
    selectedFields,
    toggleField,
    resetToDefault,
    clearAll,
    isLoading: selectorLoading,
    error: selectorError,
    totalSelected,
  } = useClinicalFieldSelector();

  const [showSelectionModal, setShowSelectionModal] = useState<boolean>(false);
  const [showResultModal, setShowResultModal] = useState<boolean>(false);
  const [showSaveLabelModal, setShowSaveLabelModal] = useState<boolean>(false);
  const [clinicalEvaluationResult, setClinicalEvaluationResult] = useState<
    ClinicalEvaluationResultDto[]
  >([]);
  const [clinicalInterpretationResults, setClinicalInterpretationResults] =
    useState<NextClinicalDtos.ClinicalNutritionalAnalysisDto[]>([]);
  const [patientContext, setPatientContext] = useState<{
    age_in_day: number;
    age_in_month: number;
    sex: Sex;
  } | null>(null);
  const dispatch = useDispatch();

  // Filtrage par code au lieu d'ID
  const { formSchema } = useDataFieldForm(
    data.filter(field => selectedFields.includes(field.code)),
    { withGeneralInfo: true }
  );

  const { formRef, handleSubmit, onError, onSubmit, onSucess, reset } = useForm(
    {
      submitFn: async formData => {
        const { age, sex, ...fieldData } = formData;
        const context = {
          [AnthroSystemCodes.AGE_IN_DAY]: age[AnthroSystemCodes.AGE_IN_DAY],
          [AnthroSystemCodes.AGE_IN_MONTH]: age[AnthroSystemCodes.AGE_IN_MONTH],
          sex,
        };
        setPatientContext(context);
        const dataFieldsResponse = Object.entries(fieldData).map(
          ([code, value]) => ({ value, code })
        );
        const response = await nextClinicalAnalysis.evaluate({
          context,
          data: dataFieldsResponse as any,
        });
        if ('data' in response) {
          setClinicalEvaluationResult(response.data);
          const interpretationResult = await nextClinicalAnalysis.interpret({
            context,
            data: response.data.filter(result => result.isPresent),
          });
          if ('data' in interpretationResult) {
            setClinicalInterpretationResults(interpretationResult.data);
            setShowResultModal(true);
          } else {
            throw new Error(JSON.parse(interpretationResult.content));
          }
        } else {
          throw new Error(JSON.parse(response.content));
        }
      },
    }
  );

  const handleSaveResult = useCallback(() => {
    setShowSaveLabelModal(true);
  }, []);

  const handleSaveLabelConfirm = useCallback(
    (labelData: { label: string } | null) => {
      setShowSaveLabelModal(false);
      if (labelData && patientContext) {
        dispatch(
          addClinicalEvaluationResult({
            name: labelData.label,
            patientContext,
            selectedFields: selectedFields,
            evaluationResults: clinicalEvaluationResult,
            interpretationResults: clinicalInterpretationResults,
          })
        );
        setShowResultModal(false);
      }
    },
    [
      dispatch,
      patientContext,
      selectedFields,
      clinicalEvaluationResult,
      clinicalInterpretationResults,
    ]
  );

  if (onLoading || loadingError)
    return (
      <Loading
        state={onLoading ? 'loading' : loadingError ? 'error' : 'empty'}
        onReload={reload}
      />
    );

  return (
    <React.Fragment>
      <KeyboardAwareScrollView
        className="w-full flex-1 bg-background-primary"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <VStack className="gap-v-3 bg-background-primary px-4 pb-3 pt-3">
          <HStack className="w-full items-center justify-between rounded-xl bg-background-secondary p-3">
            <VStack className="flex-1">
              <HStack className="mb-1 items-center justify-between gap-10">
                <Heading className="font-h4 text-lg font-medium text-typography-primary">
                  Évaluation clinique
                </Heading>
                {selectedFields.length === CLINICAL_DEFAULT_TEMPLATE.length && (
                  <Badge className="right-0 rounded-xl bg-green-100">
                    <BadgeText className="text-2xs text-green-700">
                      Recommandée
                    </BadgeText>
                  </Badge>
                )}
              </HStack>
              <Text className="mb-1 font-body text-xs font-normal text-typography-primary_light">
                6 signes cliniques essentiels pré-sélectionnés pour l'évaluation
                nutritionnelle.
              </Text>
              <Text className="font-body text-xs font-medium text-primary-c_light">
                {selectedFields.length} champ(s) sélectionné(s)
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
                selectedFields.length === CLINICAL_DEFAULT_TEMPLATE.length &&
                CLINICAL_DEFAULT_TEMPLATE.every(field =>
                  selectedFields.includes(field)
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
              isDisabled={selectedFields.length === 0}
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
              schema={formSchema.schema}
              zodSchema={formSchema.zod as any}
              ref={formRef}
              className="p-0 px-0"
              onChange={() => {}}
            />
          </ScrollView>
        </VStack>
      </KeyboardAwareScrollView>
      {selectedFields.length != 0 && (
        <HStack className="absolute bottom-0 left-0 right-0 z-10 bg-background-primary">
          <FakeBlur className="w-full px-4 py-v-2">
            <FormButton
              handleSubmit={handleSubmit}
              onSubmit={onSubmit}
              onSucess={onSucess}
              onError={onError}
              leftIcon="Microscope"
            >
              Interpreter
            </FormButton>
          </FakeBlur>
        </HStack>
      )}
      <ClinicalDataFieldSelectorModal
        fields={data}
        isVisible={showSelectionModal}
        onSelect={code => toggleField(code)}
        selectedFields={selectedFields}
        onClose={() => setShowSelectionModal(false)}
      />
      <ClinicalInterpretationResultModal
        isVisible={showResultModal}
        onClose={() => setShowResultModal(false)}
        results={clinicalInterpretationResults}
        onSave={handleSaveResult}
      />
      <ClinicalEvaluationSavingLabelModal
        isOpen={showSaveLabelModal}
        onClose={handleSaveLabelConfirm}
      />
    </React.Fragment>
  );
};
