import { usePediatricApp } from "@/adapter";
import {
  DynamicFormGenerator,
  FakeBlur,
  FormHandler,
  Loading,
} from "@/components/custom";
import { Badge, BadgeText } from "@/components/ui/badge";
import {
  Button,
  ButtonIcon,
  ButtonSpinner,
  ButtonText,
} from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { NextClinicalDtos } from "@/core/evaluation";
import { ClinicalEvaluationResultDto } from "@/core/evaluation/application/dtos/next/clinical";
import { CLINICAL_DEFAULT_TEMPLATE } from "@/src/constants/ui";
import { useClinicalFieldSelector, useDataFields } from "@/src/hooks";
import { useDataFieldForm } from "@/src/hooks/app/useDataFieldForm";
import {
  Check,
  Microscope,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react-native";
import React, { useCallback, useRef, useState } from "react";
import { ScrollView } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { ClinicalDataFieldSelectorModal } from "./ClinicalDataFieldSelectorModal";
import { ClinicalInterpretationResultModal } from "./ClinicalInterpretationResultModal";
import { ClinicalEvaluationResultModal } from "./ClinicalEvaluationResultModal";
import { ClinicalEvaluationSavingLabelModal } from "./ClinicalEvaluationSavedLabelModal";
import { useDispatch } from "react-redux";
import { addClinicalEvaluationResult } from "@/src/store/clinicalEvaluationResultStore";
import { Sex } from "@/core/shared";

export interface ClinicalEvaluationPanelProps {}

export const ClinicalEvaluationPanel: React.FC<
  ClinicalEvaluationPanelProps
> = () => {
  const {
    evaluationServices: { nextClinicalAnalysis },
  } = usePediatricApp();
  const { data, onLoading, error: loadingError, reload } = useDataFields();

  // Remplacement de l'ancien état par le hook de sélection intelligente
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
  const [error, setError] = useState<string | null>(null);
  const [onSubmit, setOnSubmit] = useState<boolean>(false);
  const [onSucess, setOnSucess] = useState<boolean>(false);
  const [clinicalEvaluationResult, setClinicalEvaluationResult] = useState<
    ClinicalEvaluationResultDto[]
  >([]);
  const [clinicalInterpretationResults, setClinicalInterpretationResults] =
    useState<NextClinicalDtos.ClinicalNutritionalAnalysisDto[]>([]);
  const [patientContext, setPatientContext] = useState<{
       age_in_day:number,
        age_in_month:number,
        sex:Sex,
  } | null>(null);
  const dispatch = useDispatch();

  // Filtrage par code au lieu d'ID
  const { formSchema } = useDataFieldForm(
    data.filter((field) => selectedFields.includes(field.code)),
    { withGeneralInfo: true }
  );
  const formRef = useRef<FormHandler<any>>(null);

  const handleSubmitForm = useCallback(async () => {
    setOnSubmit(true);
    setShowResultModal(false);
    const formData = await formRef.current?.submit();
    if (formData) {
      const { age_in_day, sex, age_in_month, birthday, ...fieldData } =
        formData;
      const context = {
        age_in_day,
        age_in_month,
        sex,
      };
      setPatientContext(context);
      const dataFieldsResponse = Object.entries(fieldData).map(
        ([code, value]) => ({ value, code })
      );
      const response = await nextClinicalAnalysis.evaluate({
        context,
        data: dataFieldsResponse,
      });
      if ("data" in response) {
        setClinicalEvaluationResult(response.data);
        const interpretationResult = await nextClinicalAnalysis.interpret({
          context: {
            birthday,
            sex,
          },
          data: response.data.filter((result) => result.isPresent),
        });
        if ("data" in interpretationResult) {
          setClinicalInterpretationResults(interpretationResult.data);
          setShowResultModal(true);
        } else {
          const _errorContent = JSON.parse(interpretationResult.content);
          setError(_errorContent);
        }
      } else {
        const _errorContent = JSON.parse(response.content);
        setError(_errorContent);
      }
    }
    setOnSubmit(false);
  }, [nextClinicalAnalysis]);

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
        state={onLoading ? "loading" : loadingError ? "error" : "empty"}
        onReload={reload}
      />
    );

  return (
    <React.Fragment>
      {/* Header fixe en haut */}
      <VStack className="absolute top-0 left-0 right-0 z-10 bg-background-primary pt-5 px-4 pb-3">
        <HStack className="w-full items-center justify-between rounded-xl bg-background-secondary p-3">
          <VStack className="flex-1">
            <HStack className="items-center justify-between mb-1 gap-10">
              <Heading className="font-h4 text-lg font-medium text-typography-primary">
                Évaluation clinique
              </Heading>
              {selectedFields.length === CLINICAL_DEFAULT_TEMPLATE.length && (
                <Badge className="bg-green-100 rounded-xl right-0">
                  <BadgeText className="text-green-700 text-2xs">
                    Recommandée
                  </BadgeText>
                </Badge>
              )}
            </HStack>
            <Text className="font-body text-xs font-normal text-typography-primary_light mb-1">
              6 signes cliniques essentiels pré-sélectionnés pour l'évaluation
              nutritionnelle.
            </Text>
            <Text className="font-body text-xs font-medium text-primary-c_light">
              {selectedFields.length} champ(s) sélectionné(s)
            </Text>
          </VStack>
          <Button
            className="h-fit rounded-full bg-primary-c_light p-0 px-2 py-2 ml-3"
            onPress={() => setShowSelectionModal(true)}
          >
            <ButtonIcon as={Plus} className="h-5 w-5 text-white" />
          </Button>
        </HStack>
      </VStack>

      {/* Barre d'actions fixe */}

      {/* ScrollView du formulaire avec gestion clavier */}
      <KeyboardAwareScrollView
        className="flex-1 bg-background-primary w-full"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 180, // Espace pour header + barre d'actions
          paddingBottom: selectedFields.length > 0 ? 100 : 20, // Espace pour boutons fixes
          paddingHorizontal: 16,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <HStack className="justify-between items-center px-4 py-2 bg-background-secondary rounded-xl mb-3">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 mr-2 rounded-xl"
            onPress={resetToDefault}
            isDisabled={
              selectedFields.length === CLINICAL_DEFAULT_TEMPLATE.length &&
              CLINICAL_DEFAULT_TEMPLATE.every((field) =>
                selectedFields.includes(field)
              )
            }
          >
            <ButtonIcon as={RotateCcw} className="text-primary-c_light" />
            <ButtonText className="text-primary-c_light text-xs font-body">
              Réinitialiser
            </ButtonText>
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="flex-1 ml-2 rounded-xl"
            onPress={clearAll}
            isDisabled={selectedFields.length === 0}
          >
            <ButtonIcon as={Trash2} className="text-red-500" />
            <ButtonText className="text-red-500 text-xs font-body">
              Tout vider
            </ButtonText>
          </Button>
        </HStack>

        {/* Formulaire dans le scroll */}
        <VStack className="rounded-xl bg-background-secondary p-3">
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

      {/* Boutons d'interprétation fixes en bas */}
      {selectedFields.length != 0 && (
        <HStack className="absolute bottom-0 left-0 right-0 z-10 bg-background-primary">
          <FakeBlur className="w-full px-4 py-v-2">
            <Button
              className={`h-v-10 w-full rounded-xl ${
                error ? "bg-red-500" : "bg-primary-c_light"
              }`}
              onPress={handleSubmitForm}
            >
              {onSubmit ? (
                <ButtonSpinner
                  size={"small"}
                  className="data-[active=true]:text-primary-c_light"
                />
              ) : (
                <ButtonIcon as={Microscope} className="text-white" />
              )}
              <ButtonText className="font-h4 font-medium text-white data-[active=true]:text-primary-c_light">
                Interpreter
              </ButtonText>

              {onSucess && <ButtonIcon as={Check} className="text-white" />}
              {error && <ButtonIcon as={X} className="text-white" />}
            </Button>
          </FakeBlur>
        </HStack>
      )}

      <ClinicalDataFieldSelectorModal
        fields={data}
        isVisible={showSelectionModal}
        onSelect={(code) => toggleField(code)}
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
