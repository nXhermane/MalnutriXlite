import {
  BottomSheetModal,
  DynamicFormGenerator,
  FakeBlur,
  FormButton,
} from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { X } from 'lucide-react-native';
import React, { memo, useEffect, useState } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { AddEntryFormSchema, AddEntryFormZodSchema } from '@/src/constants/ui';
import { useForm } from '@/src/hooks';
import {
  useGrowthFollowUpActions,
  useGrowthFollowUpState,
} from './FollowUpContext';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Sex } from '@/core/shared';
import { AnthroSystemCodes } from '@/core/constants';
import { usePediatricApp } from '@/adapter';
import { useToast } from '@/src/context';
import { GrowthIndicatorValueDto } from '@/core/evaluation';

export interface AddEntryToSerieModalProps {
  serieName: string;
  sex: Sex;
  serieId: string;
  isVisible: boolean;
  entryId?: string;
  onClose: () => void;
}

export const AddEntryToSerieModal = memo<AddEntryToSerieModalProps>(
  ({ serieId, isVisible, serieName, entryId, onClose, sex }) => {
    const toast = useToast();
    const {
      evaluationServices: { growthIndicatorValue },
    } = usePediatricApp();
    const { addEntry, updateEntryIndicators, clearError } =
      useGrowthFollowUpActions();
    const { error } = useGrowthFollowUpState();
    const { formRef, handleSubmit, onError, onSubmit, onSucess, reset } =
      useForm({
        async submitFn(data) {
          clearError();
          const { age, ...otherData } = data;
          const measures = Object.values(otherData).filter(
            (measure: any) => measure
          );
          const context = {
            sex,
            [AnthroSystemCodes.AGE_IN_DAY]: age[AnthroSystemCodes.AGE_IN_DAY],
            [AnthroSystemCodes.AGE_IN_MONTH]:
              age[AnthroSystemCodes.AGE_IN_MONTH],
          };
          const indicatorComputingResult =
            await growthIndicatorValue.calculateAllAvailableIndicator({
              ...context,
              anthropometricData: { anthropometricMeasures: measures as any },
            });
          if ('content' in indicatorComputingResult) {
            throw new Error(JSON.parse(indicatorComputingResult.content));
          }

          addEntry(serieId, {
            measures: measures as any,
            indicators: indicatorComputingResult.data,
            age_in_day: context[AnthroSystemCodes.AGE_IN_DAY],
          });
        },
      });

    useEffect(() => {
      if (onSucess && error === null) {
        onClose();
      }
      if (error) {
        toast.show('Error', "Erreur lors de l'ajout de l'entrée", error, 'top');
        onClose()
        clearError();
        reset();
      }
      return () => reset();
    }, [onSucess, error]);

    return (
      <React.Fragment>
        <BottomSheetModal
          isVisible={isVisible}
          onClose={onClose}
          stackBehavior="switch"
          snapPoints={['80%']}
          enableContentPanningGesture
        >
          <VStack className="h-full flex-1">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h4 text-lg font-medium text-typography-primary">
                Ajouter une entrée a la serie {serieName}
              </Text>

              <Pressable onPress={() => onClose()}>
                <Icon as={X} size={'md'} className="text-typography-primary" />
              </Pressable>
            </HStack>
            <KeyboardAwareScrollView
              ScrollViewComponent={BottomSheetScrollView as any}
              showsVerticalScrollIndicator={false}
            >
              <DynamicFormGenerator
                ref={formRef}
                schema={AddEntryFormSchema}
                zodSchema={AddEntryFormZodSchema}
              />
            </KeyboardAwareScrollView>
            <FakeBlur>
              <HStack className="w-full px-4 py-4">
                <FormButton
                  handleSubmit={handleSubmit}
                  onSubmit={onSubmit}
                  onError={onError || !!error}
                  onSucess={onSucess && error === null}
                  leftIcon={undefined}
                >
                  {'Ajouter'}
                </FormButton>
              </HStack>
            </FakeBlur>
          </VStack>
        </BottomSheetModal>
      </React.Fragment>
    );
  }
);
