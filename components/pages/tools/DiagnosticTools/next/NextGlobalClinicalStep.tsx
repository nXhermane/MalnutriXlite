import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { Heading } from "@/components/ui/heading";
import React, { useCallback, useRef, useState } from "react";
import {
  Button,
  ButtonIcon,
} from "@/components/ui/button";
import { Plus } from "lucide-react-native";
import { ClinicalDataFieldSelectorModal } from "./ClinicalDataFieldSelectorModal";
import {
  DynamicFormGenerator,
  FormHandler,
  Loading,
} from "@/components/custom";
import { useDataFields } from "@/src/hooks";
import { AggregateID } from "@/core/shared";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useDataFieldForm } from "@/src/hooks/app/useDataFieldForm";
import { useWizardStep } from "@/components/custom/Wizard";

export interface NextGlobalClinicalStepProps {}

export const NextGlobalClinicalStep: React.FC<
  NextGlobalClinicalStepProps
> = () => {
  const { onPrev, onNext, data, error, setData, setError } = useWizardStep();
  const { data: fields, onLoading, error: loadingError, reload } = useDataFields();
  const [selectedFields, setSelectedFields] = useState<AggregateID[]>(
    data?.selectedFields || []
  );
  const [showSelectionModal, setShowSelectionModal] = useState<boolean>(false);

  const { formSchema } = useDataFieldForm(
    fields.filter((field) => selectedFields.includes(field.id)),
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

  // Restaurer l'état si on revient à cette étape
  React.useEffect(() => {
    if (data?.selectedFields) {
      setSelectedFields(data.selectedFields);
    }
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
          <VStack className="w-[80%]">
            <Heading className="font-h4 text-lg font-medium text-typography-primary">
              Ajouter des champs cliniques
            </Heading>
            <Text className="font-body text-xs font-normal text-typography-primary_light">
              Sélectionnez les champs d'évaluation clinique que vous souhaitez
              remplir pour ce patient.
            </Text>
          </VStack>
          <Button
            className="h-fit rounded-full bg-primary-c_light p-0 px-2 py-2"
            onPress={() => setShowSelectionModal(true)}
          >
            <ButtonIcon as={Plus} className="h-5 w-5 text-white" />
          </Button>
        </HStack>

        <VStack className="rounded-xl bg-background-secondary p-3">
          <KeyboardAwareScrollView
            showsVerticalScrollIndicator={false}
            {...(selectedFields.length >= 2 && {
              contentContainerClassName: "pb-16",
            })}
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
          </KeyboardAwareScrollView>
        </VStack>
      </VStack>

      <ClinicalDataFieldSelectorModal
        fields={fields}
        isVisible={showSelectionModal}
        onSelect={(id) => {
          setSelectedFields((prev) =>
            prev.includes(id)
              ? prev.filter((fieldId) => fieldId !== id)
              : [...prev, id]
          );
        }}
        selectedFields={selectedFields}
        onClose={() => setShowSelectionModal(false)}
      />
    </VStack>
  );
};
