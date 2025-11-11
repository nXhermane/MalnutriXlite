import {
  ActionSheetModal,
  DynamicFormGenerator,
  FakeBlur,
  FormButton,
} from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AddSerieFormSchema, AddSerieFormZodSchema } from '@/src/constants/ui';
import { useForm } from '@/src/hooks';
import { X } from 'lucide-react-native';
import React, { memo } from 'react';
import {
  KeyboardAwareScrollView,
} from 'react-native-keyboard-controller';
import { useGrowthFollowUpActions } from '../FollowUpContext';

interface AddSerieModalProps {
  isVisible: boolean;
  onClose: () => void;
}

export const AddSerieModal = memo<AddSerieModalProps>(
  ({ isVisible, onClose }) => {
    const {addSeries} = useGrowthFollowUpActions()
    const { formRef, handleSubmit, onError, onSubmit, onSucess, reset } =
      useForm({
        async submitFn(data) {
         addSeries({
          name: data.name,
          sex: data.sex ,
          entries: []
         })
         onClose();
        },
      });
    const _onClose = () => {
      onClose();
      reset();
    };
    return (
      <React.Fragment>
        <ActionSheetModal isVisible={isVisible} onClose={_onClose}>
          <VStack className="w-full">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h3 text-lg font-semibold text-typography-primary">
                Nouveau suivi
              </Text>
              <Pressable
                onPress={() => {
                  _onClose();
                }}
              >
                <Icon as={X} size={'md'} className="text-typography-primary" />
              </Pressable>
            </HStack>
            <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
              <DynamicFormGenerator
                ref={formRef}
                schema={AddSerieFormSchema}
                zodSchema={AddSerieFormZodSchema}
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
        </ActionSheetModal>
      </React.Fragment>
    );
  }
);
