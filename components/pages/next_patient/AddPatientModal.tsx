import {
  BottomSheetModal,
  DynamicFormGenerator,
  FakeBlur,
  FormButton,
} from '@/components/custom';
import React, { useEffect, useMemo } from 'react';
import { memo } from 'react';
import {
  usePatientsPageActions,
  usePatientsPageState,
} from './PatientsPageContext';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Pressable } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import { X } from 'lucide-react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import {
  AddPatientFormSchema,
  AddPatientFormZodSchema,
} from '@/src/constants/ui';
import { useAddPatientFormHandle } from '@/src/hooks';
import { useToast } from '@/src/context';
import { uiBus } from '@/uiBus';
import { PatientInteractionType } from '@/src/store/patientUiInteraction';
export interface AddPatientModalProps {
  isVisible: boolean;
  onClose: (val?: boolean | undefined) => void;
}
export const AddPatientModal: React.NamedExoticComponent<AddPatientModalProps> =
  memo(({ isVisible, onClose }) => {
    const toast = useToast();
    const {
      formRef,
      addedPatientInfo,
      handleSubmit,
      onError,
      onSubmit,
      onSucess,
      reset,
    } = useAddPatientFormHandle();
    useEffect(() => {
      if (onSucess && addedPatientInfo) {
        toast.show(
          'Success',
          'Patient enregistré',
          `Les informations de ${addedPatientInfo.fullname} ont été sauvegardées avec succès`
        );
        // Fermer le modal après un délai pour permettre au toast de s'afficher
        setTimeout(() => {
          reset();
          onClose();
          uiBus.emit('patient:activity:record', {
            id: addedPatientInfo.id,
            lastInteraction: PatientInteractionType.ADDED,
          });
        }, 100);
      }
    }, [onSucess, addedPatientInfo]);

    return (
      <React.Fragment>
        <BottomSheetModal
          isVisible={isVisible}
          onClose={() => {
            onClose();
          }}
          snapPoints={['85%']}
        >
          <VStack className="h-full flex-1">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h3 text-lg font-semibold text-typography-primary">
                Nouveau patient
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
                schema={AddPatientFormSchema}
                zodSchema={AddPatientFormZodSchema}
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
                    {'Ajouter'}
                  </FormButton>
                </HStack>
              </FakeBlur>
            </KeyboardAwareScrollView>
          </VStack>
        </BottomSheetModal>
      </React.Fragment>
    );
  });
