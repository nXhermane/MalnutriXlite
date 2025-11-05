import {
  BottomSheetModal,
  DynamicFormGenerator,
  FakeBlur,
  FormButton,
} from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import React, { memo, useState } from 'react';
import { Pressable } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import { X } from 'lucide-react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import {
  QuickDiagnosticFormSchema,
  QuickDiagnosticFormZodSchema,
} from '@/src/constants/ui';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useForm } from '@/src/hooks';
import { usePediatricApp } from '@/adapter';
import {
  AnthroSystemCodes,
  CLINICAL_SIGNS,
  OBSERVATIONS,
} from '@/core/constants';
import { NextNutritionalAssessmentResultDto } from '@/core/evaluation';
import { QuickDiagnosticResultModal } from './QuickDiagnosticResultModal';

export interface QuickDiagnosticModalProps {
  isVisible: boolean;
  onClose: () => void;
}

export const QuickDiagnosticModal: React.NamedExoticComponent<QuickDiagnosticModalProps> =
  memo(({ isVisible, onClose }) => {
    const {
      evaluationServices: { nutritionalDiagnostic },
    } = usePediatricApp();
    const [diagnosticResult, setDiagnosticResult] =
      useState<NextNutritionalAssessmentResultDto | null>(null);
    const { formRef, handleSubmit, onError, onSubmit, onSucess, reset } =
      useForm({
        submitFn: async data => {
          const entries = Object.entries(data).filter(
            ([, val]) => val !== undefined
          );
          const anthroData = entries
            .filter(([key]) =>
              [
                AnthroSystemCodes.WEIGHT,
                AnthroSystemCodes.LENGTH,
                AnthroSystemCodes.HEIGHT,
                AnthroSystemCodes.HEAD_CIRCUMFERENCE,
                AnthroSystemCodes.SSF,
                AnthroSystemCodes.MUAC,
                AnthroSystemCodes.TSF,
              ].includes(key as AnthroSystemCodes)
            )
            .map(([, val]) => val);
          const dataFields = [
            {
              code: OBSERVATIONS.EDEMA_PRESENCE,
              value: data[CLINICAL_SIGNS.EDEMA] === 'no' ? false : true,
            },
          ];
          const context = {
            [AnthroSystemCodes.AGE_IN_DAY]:
              data.age[AnthroSystemCodes.AGE_IN_DAY],
            [AnthroSystemCodes.AGE_IN_MONTH]:
              data.age[AnthroSystemCodes.AGE_IN_MONTH],
            [AnthroSystemCodes.SEX]: data[AnthroSystemCodes.SEX],
          };
          const result =
            await nutritionalDiagnostic.makeNextIndependentDiagnostic({
              anthropometric: { anthropometricMeasures: anthroData as any },
              clinical: dataFields,
              biological: [],
              context,
            });
          console.log(result)
          if ('content' in result) throw new Error(JSON.parse(result.content));
          setDiagnosticResult(result.data);
        },
      });
    return (
      <React.Fragment>
        <BottomSheetModal
          isVisible={isVisible}
          onClose={onClose}
          snapPoints={['85%']}
        >
          <VStack className="h-full flex-1">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h3 text-lg font-semibold text-typography-primary">
                Nouveau diagnostic
              </Text>
              <Pressable
                onPress={() => {
                  onClose();
                }}
              >
                <Icon as={X} size={'md'} className="text-typography-primary" />
              </Pressable>
            </HStack>
            <KeyboardAwareScrollView
              ScrollViewComponent={BottomSheetScrollView as any}
              showsVerticalScrollIndicator={false}
            >
              <DynamicFormGenerator
                ref={formRef}
                schema={QuickDiagnosticFormSchema}
                zodSchema={QuickDiagnosticFormZodSchema}
              />
              <FakeBlur>
                <HStack className="w-full px-4 py-4">
                  <FormButton
                    handleSubmit={handleSubmit}
                    onSubmit={onSubmit}
                    onError={onError}
                    onSucess={onSucess}
                    leftIcon={undefined}
                  >
                    {'Faire le diagnostic'}
                  </FormButton>
                </HStack>
              </FakeBlur>
            </KeyboardAwareScrollView>
          </VStack>
        </BottomSheetModal>
        <QuickDiagnosticResultModal
          isVisible={diagnosticResult !== null}
          onClose={() => setDiagnosticResult(null)}
          data={diagnosticResult!}
        />
      </React.Fragment>
    );
  });
