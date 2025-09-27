import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { Heading } from "@/components/ui/heading";
import React, { useCallback, useRef, useState } from "react";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { Plus, RotateCcw, Trash2 } from "lucide-react-native";
import { ClinicalDataFieldSelectorModal } from "./ClinicalDataFieldSelectorModal";
import {
  DynamicFormGenerator,
  FormHandler,
  Loading,
} from "@/components/custom";
import { useDataFields, useClinicalFieldSelector } from "@/src/hooks";
import { AggregateID } from "@/core/shared";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { ScrollView } from "react-native";
import { useDataFieldForm } from "@/src/hooks/app/useDataFieldForm";
import { useWizardStep } from "@/components/custom/Wizard";
import { CLINICAL_DEFAULT_TEMPLATE } from "@/src/constants/ui";
import { Badge, BadgeText } from "@/components/ui/badge";

export interface NextGlobalClinicalStepProps {}

export const NextGlobalClinicalStep: React.FC<
  NextGlobalClinicalStepProps
> = () => {
  const { onPrev, onNext, data, error, setData, setError } = useWizardStep();
  const {
    data: fields,
    onLoading,
    error: loadingError,
    reload,
  } = useDataFields();

  // Utilisation du même hook que ClinicalEvaluationPanel pour cohérence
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

  const { formSchema } = useDataFieldForm(
    fields.filter((field) => selectedFields.includes(field.code)),
    { withGeneralInfo: false }
  );
  const formRef = useRef<FormHandler<any>>(null);

  // Configuration du wizard
  React.useEffect(() => {
    onNext(async (e) => {
      setError(null);
      setData(null);

      if (selectedFields.length === 0) {
        e.preventDefault();
        setError("Veuillez sélectionner au moins un champ clinique");
        return;
      }

      const formData = await formRef.current?.submit();
      if (formData) {
        const { age_in_day, sex, age_in_month, birthday, ...fieldData } =
          formData;

        // Transformation en DatafieldResponses[]
        const dataFieds: any[] = Object.entries(fieldData).map(
          ([code, value]) => ({
            code,
            value,
          })
        );

        setData({
          formState: formRef.current?.getState(),
          selectedFields,
          data: dataFieds,
        });
      } else {
        e.preventDefault();
        setError("Erreur de validation du formulaire clinique");
      }
    });

    onPrev((e) => {});
  }, [selectedFields]);

  // Synchronisation avec l'état wizard (le hook gère sa propre persistance)
  React.useEffect(() => {
    // Le hook useClinicalFieldSelector gère sa propre logique de persistance
    // Nous gardons la compatibilité avec le wizard mais utilisons les méthodes du hook
  }, [data]);

  if (onLoading || loadingError)
    return (
      <Loading
        state={onLoading ? "loading" : loadingError ? "error" : "empty"}
        onReload={reload}
      />
    );

  return (
    <VStack className="w-full flex-1 px-4">
      <VStack className="w-full flex-1 pt-5">
        <HStack className="mb-3 w-full items-center justify-between rounded-xl bg-background-secondary p-3">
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
        {/* ScrollView du formulaire avec gestion clavier */}
        <KeyboardAwareScrollView
          className="flex-1 bg-background-primary w-full"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Barre d'actions intelligente */}
          <HStack className=" justify-between items-center px-4 py-2 bg-background-secondary rounded-xl mb-3">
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
                initialState={data?.formState}
                onChange={() => {
                  setError(null);
                }}
              />
            </ScrollView>
          </VStack>
        </KeyboardAwareScrollView>
      </VStack>

      <ClinicalDataFieldSelectorModal
        fields={fields}
        isVisible={showSelectionModal}
        onSelect={toggleField}
        selectedFields={selectedFields}
        onClose={() => setShowSelectionModal(false)}
      />
    </VStack>
  );
};
