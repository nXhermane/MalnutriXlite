import { FormHandler } from '@/components/custom/DynamicFormGenerator';
import { useWizardStep } from '@/components/custom/Wizard';
import { VStack } from '@/components/ui/vstack';
import React, { useEffect, useRef, useState } from 'react';
import { AnthropometricCalcualtorForm } from '../AnthropometicCalculatorForm';
import {
  AnthropometricCalculatorFormSchema,
  AnthropometricCalculatorFormZodSchema,
} from '@/src/constants/ui';
import { DiagnosticIntroModal } from './DiagnosticIntroModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AnthroSystemCodes } from '@/core/constants';

export interface NextGlobalAnthropometricStepProps {}

export const NextGlobalAnthropometricStep: React.FC<
  NextGlobalAnthropometricStepProps
> = ({}) => {
  const { onNext, setError, setData, data } = useWizardStep();
  const formRef =
    useRef<FormHandler<typeof AnthropometricCalculatorFormSchema>>(null);
  const [showIntroModal, setShowIntroModal] = useState<boolean>(false);

  // Check if intro modal should be shown
  useEffect(() => {
    const checkIntroModal = async () => {
      try {
        const dontShow = await AsyncStorage.getItem(
          'next_global_anthropometric_intro_shown'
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
          'next_global_anthropometric_intro_shown',
          'true'
        );
      } catch (error) {
        console.error('Error saving intro modal preference:', error);
      }
    }
  };

  useEffect(() => {
    onNext(async e => {
      setError(null);
      setData(null);
      const data = await formRef.current?.submit();
      if (data) {
        const { sex, age, ...anthropometricProps } = data;
        const anthropometricMeasures = Object.values(
          anthropometricProps
        ).filter(value => !!value);
        const request = {
          context: {
            [AnthroSystemCodes.AGE_IN_DAY]: age[AnthroSystemCodes.AGE_IN_DAY],
            [AnthroSystemCodes.AGE_IN_MONTH]:
              age[AnthroSystemCodes.AGE_IN_MONTH],
            sex,
          },
          anthropometricData: { anthropometricMeasures },
        };
        setData({
          formState: formRef.current?.getState(),
          data: request,
        });
      } else {
        e.preventDefault();
        setError('Erreur de validation de donnée');
      }
    });
  }, [formRef]);

  return (
    <React.Fragment>
      <VStack className="lex-1">
        <VStack className="bg-background-primary">
          <AnthropometricCalcualtorForm
            formRef={formRef}
            schema={AnthropometricCalculatorFormSchema}
            zodSchema={AnthropometricCalculatorFormZodSchema}
            initialState={data?.formState}
          />
        </VStack>
      </VStack>

      <DiagnosticIntroModal
        isVisible={showIntroModal}
        onClose={() => setShowIntroModal(false)}
        title="Étape Anthropométrique - Diagnostic Global"
        description="Commencez votre diagnostic global en saisissant les mesures anthropométriques du patient. Ces données sont essentielles pour évaluer la croissance et établir un diagnostic nutritionnel complet."
        onDontShowAgain={handleIntroModalClose}
      />
    </React.Fragment>
  );
};
