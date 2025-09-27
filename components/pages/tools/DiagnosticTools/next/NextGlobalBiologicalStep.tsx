import { Loading } from "@/components/custom/Loading";
import {
  FormHandler,
  DynamicFormGenerator,
} from "@/components/custom/DynamicFormGenerator";
import { useWizardStep } from "@/components/custom/Wizard";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import {
  useBiochemicalReference,
  useBiologicalInterpretationFormManager,
  useBiologicalFieldSelector,
} from "@/src/hooks";
import { Plus, RotateCcw, Trash2 } from "lucide-react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { ScrollView } from "react-native";
import { BiologicalInterpretationBiomakerSelectorModal } from "../BiologicalInterpretationBiomakerSelectorModal";
import { BIOLOGICAL_DEFAULT_TEMPLATE } from "@/src/constants/ui";
import { Badge, BadgeText } from "@/components/ui/badge";

export interface NextGlobalBiologicalStepProps {}

export const NextGlobalBiologicalStep: React.FC<
  NextGlobalBiologicalStepProps
> = ({}) => {
  const { onPrev, onNext, data, error, setData, setError } = useWizardStep();
  const [showSelectionModal, setShowSelectionModal] = useState<boolean>(false);
  const {
    data: biochemicalDtos,
    error: errorOnGetBiochemicalDtos,
    onLoading,
  } = useBiochemicalReference();

  // Utilisation du hook de sélection pour cohérence
  const {
    selectedFields: selectedBioMarker,
    toggleField,
    resetToDefault,
    clearAll,
  } = useBiologicalFieldSelector();

  // Hook de formulaire avec filtrage des données sélectionnées
  const { formSchema, zodValidation } = useBiologicalInterpretationFormManager(
    biochemicalDtos?.filter((field) => selectedBioMarker.includes(field.code)),
    false  // Wizard gère les infos générales
  );

  const dynamicFormRef = useRef<FormHandler<any>>(null);
  useEffect(() => {
    onNext(async e => {
      setError(null);
      setData(null);
      const data = await dynamicFormRef.current?.submit();
      if (data) {
        setData({
          formState: dynamicFormRef.current?.getState(),
          data: Object.values(data),
          selectedBioMarker,
        });
      } else {
        e.preventDefault();
        setError("Erreur de validation.");
      }
    });
    onPrev(e => {});
  }, [selectedBioMarker]);
  // Synchronisation avec l'état wizard
  useEffect(() => {
    // Le hook useBiologicalFieldSelector gère sa propre logique
    // Nous gardons la compatibilité avec le wizard
  }, [data]);
  if (onLoading) return <Loading>Chargement...</Loading>;
  return (
    <React.Fragment>
      <VStack className="w-full flex-1 px-4">
        <VStack className="w-full flex-1 pt-5">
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
                {selectedBioMarker.length} biomarqueur(s) sélectionné(s)
              </Text>
            </VStack>
            <Button
              className="h-fit rounded-full bg-primary-c_light p-0 px-2 py-2 ml-3"
              onPress={() => setShowSelectionModal(true)}
            >
              <ButtonIcon as={Plus} className="h-5 w-5 text-white" />
            </Button>
          </HStack>
{/* ScrollView unifié avec gestion clavier */}
<KeyboardAwareScrollView
        className="flex-1 w-full bg-background-primary "
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
        }}
        keyboardShouldPersistTaps="handled"
      >
          {/* Barre d'actions intelligente */}
          <HStack className="justify-between items-center px-4 py-2 bg-background-secondary rounded-xl mb-3">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 mr-2 rounded-xl"
              onPress={resetToDefault}
              isDisabled={selectedBioMarker.length === 0}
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

          <VStack className="rounded-xl bg-background-secondary p-3">
            <ScrollView
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
              style={{ maxHeight: '100%' }}
            >
              <DynamicFormGenerator
                schema={formSchema}
                zodSchema={zodValidation}
                ref={dynamicFormRef}
                className="p-0 px-0"
                initialState={data ? data.formState : undefined}
              />
            </ScrollView>
          </VStack>
          </KeyboardAwareScrollView>
        </VStack>
      </VStack>
      <BiologicalInterpretationBiomakerSelectorModal
        biomarkers={biochemicalDtos ?? []}
        isVisible={showSelectionModal}
        onClose={() => setShowSelectionModal(false)}
        selectedBiomarkers={selectedBioMarker}
        onSelect={toggleField}
      />
    </React.Fragment>
  );
};
