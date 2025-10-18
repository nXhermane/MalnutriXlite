import { usePediatricApp } from "@/adapter";
import {
    DynamicFormGenerator,
    FakeBlur,
    FormHandler,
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
import {
    BiochemicalReferenceDto,
    BiologicalAnalysisInterpretationDto
} from "@/core/evaluation";
import { BIOLOGICAL_DEFAULT_TEMPLATE } from "@/src/constants/ui";
import { useToast } from "@/src/context";
import { useBiologicalFieldSelector, useBiologicalInterpretationFormManager, useBiochemicalReference } from "@/src/hooks";
import { Check, Microscope, Plus, RotateCcw, Trash2, X } from "lucide-react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { BiologicalInterpretationBiomakerSelectorModal } from "./BiologicalInterpretationBiomakerSelectorModal";
import { BiologicalInterpretationResultModal } from "./BiologicalInterpretationResultModal";
import { DiagnosticIntroModal } from "./next/DiagnosticIntroModal";
import { useDispatch } from "react-redux";
import { addBiologicalInterpretationResult } from "@/src/store/biologicalInterpretationResultStore";
import AsyncStorage from "@react-native-async-storage/async-storage";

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
    totalSelected
  } = useBiologicalFieldSelector();

  const { formSchema, zodValidation } = useBiologicalInterpretationFormManager(
    (biochemicalDtos || biochemicalData)?.filter((field) => selectedBioMarker.includes(field.code)),
    true
  );
  const dynamicFormRef = useRef<FormHandler<any>>(null);
  const [error, setError] = useState<string | null>(null);
  const [onSubmit, setOnSubmit] = useState<boolean>(false);
  const [onSucess, setOnSucess] = useState<boolean>(false);
  const [biologicalInterpretationResults, setBiologicalInterpretationResults] =
    useState<BiologicalAnalysisInterpretationDto[]>([]);
  const [showResultModal, setShowResultModal] = useState<boolean>(false);
  const [patientData, setPatientData] = useState<any>(null);
  const [biomarkerValues, setBiomarkerValues] = useState<Record<string, any>>({});
  const [showIntroModal, setShowIntroModal] = useState<boolean>(false);

  // Check if intro modal should be shown
  useEffect(() => {
    const checkIntroModal = async () => {
      try {
        const dontShow = await AsyncStorage.getItem(
          "biological_interpretation_intro_shown"
        );
        if (!dontShow) {
          setShowIntroModal(true);
        }
      } catch (error) {
        console.error("Error checking intro modal preference:", error);
      }
    };
    checkIntroModal();
  }, []);

  const handleIntroModalClose = async (dontShowAgain: boolean) => {
    setShowIntroModal(false);
    if (dontShowAgain) {
      try {
        await AsyncStorage.setItem("biological_interpretation_intro_shown", "true");
      } catch (error) {
        console.error("Error saving intro modal preference:", error);
      }
    }
  };

  const handleSubmitForm = useCallback(async () => {
    setOnSubmit(true);
    setError(null);
    setOnSucess(false);
    const data = await dynamicFormRef.current?.submit();
    if (data) {
      const { age_in_day, age_in_month, sex, birthday, ...biologicalTestValues } = data;
      setPatientData({ age_in_day, age_in_month, sex, birthday });
      setBiomarkerValues(biologicalTestValues);
      const results = await biologicalAnalysis.makeInterpretation({
        age_in_day,
        age_in_month,
        sex,
        biologicalTestResults: Object.values(biologicalTestValues),
      });
      if ("data" in results) {
        setBiologicalInterpretationResults(results.data);
        setOnSucess(true);
        setShowResultModal(true);
      } else {
        console.error(JSON.parse(results.content));
        setError(JSON.parse(results.content));
      }
    }
    setOnSubmit(false);
  }, []);
  useEffect(() => {
    if (error) {
      toast.show("Error", "Erreur lors de l'interpretation", error);
    }
  }, [error]);
  return (
    <React.Fragment>
      {/* Header fixe en haut */}
      <VStack className=" top-0 left-0 right-0 z-10 bg-background-primary pt-5 px-4 pb-3">
        <HStack className="mb-3 w-full items-center justify-between rounded-xl bg-background-secondary p-3">
          <VStack className="flex-1">
            <HStack className="items-center justify-between mb-1 gap-10">
              <Heading className="font-h4 text-lg font-medium text-typography-primary">
                Évaluation biologique
              </Heading>
              {selectedBioMarker.length === BIOLOGICAL_DEFAULT_TEMPLATE.length && (
                <Badge className="bg-green-100 rounded-xl right-0" >
                  <BadgeText className="text-green-700 text-2xs">Recommandée</BadgeText>
                </Badge>
              )}
            </HStack>
            <Text className="font-body text-xs font-normal text-typography-primary_light mb-1">
              6 biomarqueurs essentiels pré-sélectionnés pour l'évaluation nutritionnelle.
            </Text>
            <Text className="font-body text-xs font-medium text-primary-c_light">
              {totalSelected} biomarqueur(s) sélectionné(s)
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

      {/* ScrollView unifié avec gestion clavier */}
      <KeyboardAwareScrollView
        className="flex-1 w-full bg-background-primary "
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
        }}
        keyboardShouldPersistTaps="handled"
      >
          {/* Barre d'actions fixe */}
          <HStack className="justify-between items-center px-4 py-2 bg-background-secondary rounded-xl mb-3">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 mr-2 rounded-xl"
            onPress={resetToDefault}
            isDisabled={selectedBioMarker.length === BIOLOGICAL_DEFAULT_TEMPLATE.length &&
              BIOLOGICAL_DEFAULT_TEMPLATE.every(field => selectedBioMarker.includes(field))}

          >
            <ButtonIcon as={RotateCcw} className="text-primary-c_light" />
            <ButtonText className="text-primary-c_light text-xs font-body">Réinitialiser</ButtonText>
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="flex-1 ml-2 rounded-xl"
            onPress={clearAll}
            isDisabled={selectedBioMarker.length === 0}
          >
            <ButtonIcon as={Trash2} className="text-red-500" />
            <ButtonText className="text-red-500 text-xs font-body">Tout vider</ButtonText>
          </Button>
        </HStack>
     
        {/* Formulaire dans le scroll */}
           
        <VStack className="rounded-xl bg-background-secondary p-3 pb-v-10">
          <ScrollView
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
           
          >
            <DynamicFormGenerator
              schema={formSchema}
              zodSchema={zodValidation}
              ref={dynamicFormRef}
              className="p-0 px-0"
              onChange={() => {
                setError(null);
                setOnSubmit(false);
                setOnSucess(false);
              }}
            />
          </ScrollView>
        </VStack>
      </KeyboardAwareScrollView>

      {/* Boutons d'interprétation fixes en bas */}
     
        <HStack className="absolute bottom-0 left-0 right-0 z-10 bg-background-primary px-4 py-v-2">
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
        onSave={(label) => {
          if (patientData && biomarkerValues) {
            dispatch(addBiologicalInterpretationResult({
              name: label,
              usedData: {
                patientInfo: patientData,
                selectedBiomarkers: selectedBioMarker,
                biomarkerValues: biomarkerValues,
              },
              result: biologicalInterpretationResults,
            }));
            toast.show("Success", "Résultat sauvegardé", "Le résultat a été ajouté à l'historique.");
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
