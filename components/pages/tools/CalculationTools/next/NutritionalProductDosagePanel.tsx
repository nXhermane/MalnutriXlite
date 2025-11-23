import React, { memo, useState, useEffect } from 'react';
import { VStack } from '@/components/ui/vstack';
import {
  NutritionalProductDosageFormSchema,
  NutritionalProductDosageFromZodSchema,
} from '@/src/constants/ui/formSchema/NutritionalProductDosageFormSchema';
import { NutritionalProductDosageForm } from './NutritionalProductDosageForm';
import { FakeBlur, FormButton } from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { useForm, usePicker } from '@/src/hooks';
import { usePediatricApp } from '@/adapter';
import { NutritionalProductDosageResultModal } from './NutritionalProductDosageResultModal';
import { NutritionalProductDosageDto } from '@/core/nutrition_care/application/dtos/next';
import { useDispatch } from 'react-redux';
import { addNutritionalProductDosageResult } from '@/src/store/nutritionalProductDosageResultStore';
import { NutritionalProductDosageSavingLabelModal } from './NutritionalProductDosageSavedLabelModal';
import { CalculationIntroModal } from './CalculationIntroModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AnthroSystemCodes } from '@/core/constants';

export const NutritionalProductDosagePanel = memo(() => {
  const [showResultModal, setShowResultModal] = useState<boolean>(false);
  const [showIntroModal, setShowIntroModal] = useState<boolean>(false);
  const [dosage, setDosage] = useState<NutritionalProductDosageDto | null>(
    null
  );
  const {
    nutritionCareServices: { nextNutritionalProduct },
  } = usePediatricApp();
  const dispatch = useDispatch();
  const { closePicker, isOpen, openPicker } = usePicker<{ label: string }>();

  // Check if intro modal should be shown
  useEffect(() => {
    const checkIntroModal = async () => {
      try {
        const dontShow = await AsyncStorage.getItem(
          'nutritional_product_dosage_intro_shown'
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
          'nutritional_product_dosage_intro_shown',
          'true'
        );
      } catch (error) {
        console.error('Error saving intro modal preference:', error);
      }
    }
  };

  const { formRef, handleSubmit, onError, onSubmit, onSucess } = useForm({
    submitFn: async data => {
      const { age, ...context } = data;
      const result = await nextNutritionalProduct.evaluate({
        context: {
          ...context,
          [AnthroSystemCodes.AGE_IN_MONTH]: age[AnthroSystemCodes.AGE_IN_MONTH],
        }
      });
      if ('data' in result) {
        setShowResultModal(true);
        setDosage(result.data);
      } else {
        const _errorContent = JSON.parse(result.content);
        throw new Error(_errorContent.splice(_errorContent.lastIndexOf("]:") + 2));
      }
    },
  });

  const handleSaveResult = React.useCallback(async () => {
    const label = await openPicker();
    if (label && dosage) {
      dispatch(
        addNutritionalProductDosageResult({
          name: label.label,
          result: dosage,
          usedData: {
            productType: dosage.productType,
            calculatedQuantity: {
              minValue: dosage.calculatedQuantity.minValue,
              maxValue: dosage.calculatedQuantity.maxValue || undefined,
              unit: dosage.calculatedQuantity.unit,
            },
            feedingFrequencies: dosage.feedingFrequencies,
            recommendedQuantity: dosage.recommendedQuantity,
          },
        })
      );
      setShowResultModal(false);
    }
  }, [openPicker, dosage, addNutritionalProductDosageResult]);

  return (
    <React.Fragment>
      <VStack className="h-full w-full flex-1 bg-background-primary pb-14">
        <NutritionalProductDosageForm
          formRef={formRef}
          schema={NutritionalProductDosageFormSchema}
          zodSchema={NutritionalProductDosageFromZodSchema}
        />
      </VStack>
      <HStack className="absolute bottom-0 w-full overflow-hidden rounded-xl">
        <FakeBlur className="w-full px-4 py-4">
          <FormButton
            handleSubmit={handleSubmit}
            onError={onError}
            onSubmit={onSubmit}
            onSucess={onSucess}
          >
            Evaluate
          </FormButton>
        </FakeBlur>
      </HStack>
      <NutritionalProductDosageResultModal
        isVisible={showResultModal}
        onClose={() => setShowResultModal(false)}
        onSave={handleSaveResult}
        data={dosage ? dosage : undefined}
      />

      <NutritionalProductDosageSavingLabelModal
        isOpen={isOpen}
        onClose={value => {
          closePicker(value);
        }}
      />

      <CalculationIntroModal
        isVisible={showIntroModal}
        onClose={() => setShowIntroModal(false)}
        title="Dosage de laits thérapeutiques"
        description="Calculez les dosages optimaux des laits thérapeutiques. Entrez les informations requises ci-dessous pour obtenir des recommandations personnalisées basées sur l'âge, le poids, etc."
        onDontShowAgain={handleIntroModalClose}
      />
    </React.Fragment>
  );
});
