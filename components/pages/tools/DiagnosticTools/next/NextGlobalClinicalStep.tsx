import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import React, { useCallback, useRef, useState } from 'react';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Plus, RotateCcw, Trash2 } from 'lucide-react-native';
import { ClinicalDataFieldSelectorModal } from './ClinicalDataFieldSelectorModal';
import {
  DynamicFormGenerator,
  FormHandler,
  Loading,
} from '@/components/custom';
import { useDataFields, useClinicalFieldSelector } from '@/src/hooks';
import { AggregateID } from '@/core/shared';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { ScrollView } from 'react-native';
import { useDataFieldForm } from '@/src/hooks/app/useDataFieldForm';
import { useWizardStep } from '@/components/custom/Wizard';
import { CLINICAL_DEFAULT_TEMPLATE } from '@/src/constants/ui';
import { Badge, BadgeText } from '@/components/ui/badge';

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

  const { formSchema, zodValidation } = useDataFieldForm(
    fields.filter(field => selectedFields.includes(field.code)),
    { withGeneralInfo: false }
  );
  const formRef = useRef<FormHandler<any>>(null);

  // Configuration du wizard
  React.useEffect(() => {
    onNext(async e => {
      setError(null);
      setData(null);

      if (selectedFields.length === 0) {
        e.preventDefault();
        setError('Veuillez sélectionner au moins un champ clinique');
        return;
      }

      const formData = await formRef.current?.submit();
      if (formData) {
        // Transformation en DatafieldResponses[]
        const dataFieds: any[] = Object.entries(formData).map(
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
        setError('Erreur de validation du formulaire clinique');
      }
    });

    onPrev(e => {});
  }, [selectedFields]);

  // Synchronisation avec l'état wizard (le hook gère sa propre persistance)
  React.useEffect(() => {
    // Le hook useClinicalFieldSelector gère sa propre logique de persistance
    // Nous gardons la compatibilité avec le wizard mais utilisons les méthodes du hook
  }, [data]);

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
        <VStack className="px-4">
          <ScrollView
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          >
            <DynamicFormGenerator
              schema={formSchema}
              zodSchema={zodValidation}
              ref={formRef}
              className="p-0 px-0"
              onChange={() => {}}
            />
          </ScrollView>
        </VStack>
      </KeyboardAwareScrollView>

      <ClinicalDataFieldSelectorModal
        fields={fields}
        isVisible={showSelectionModal}
        onSelect={toggleField}
        selectedFields={selectedFields}
        onClose={() => setShowSelectionModal(false)}
      />
    </React.Fragment>
  );
};
