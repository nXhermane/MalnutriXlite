import { BottomSheetModal, FakeBlur, FormButton } from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import React, { memo, useEffect } from 'react';
import { Pressable } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import { X } from 'lucide-react-native';
import { useDeletePatients } from '@/src/hooks/pages/next_patients';
import { AggregateID } from '@/core/shared';
import { useToast } from '@/src/context';
import { uiBus } from '@/uiBus';

export interface DeletePatientModalProps {
  isVisible: boolean;
  onClose: () => void;
  selectedPatientIds: AggregateID[];
}
export const DeletePatientModal: React.NamedExoticComponent<DeletePatientModalProps> =
  memo(({ isVisible, onClose, selectedPatientIds }) => {
    const toast = useToast();
    const { handle, onError, onLoading, onSucess, reset } =
      useDeletePatients(selectedPatientIds);
    useEffect(() => {
      if (onSucess) {
        setTimeout(() => {
          toast.show('Success', 'Patients supprimés avec success.');
          onClose();
               
          reset();
        }, 100);
      }
    }, [onSucess]);
    return (
      <React.Fragment>
        <BottomSheetModal
          isVisible={isVisible}
          onClose={onClose}
          snapPoints={['35%']}
        >
          <VStack className="h-full flex-1">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h3 text-lg font-semibold text-typography-primary">
                Comfirmation de suppression
              </Text>
              <Pressable
                onPress={() => {
                  onClose();
                }}
              >
                <Icon as={X} size={'md'} className="text-typography-primary" />
              </Pressable>
            </HStack>
            <VStack>
              <HStack className="px-4 py-2">
                <Text className="text-body text-sm font-normal text-typography-primary_light">
                  Vous êtes sur le point de supprimer définitivement{' '}
                  {`${selectedPatientIds.length} patient${selectedPatientIds.length > 1 ? 's' : ''}`}
                </Text>
              </HStack>
              <HStack
                className={
                  'mx-4 gap-1 rounded-lg border-[1px] border-red-600/50 bg-red-500/5 px-4 py-2'
                }
              >
                <Text className={'font-body text-xs text-red-400'}>
                  <Text bold className={'font-body text-xs text-red-400'}>
                    Attention !
                  </Text>{' '}
                  Cette action est irréversible. Toutes les données associées
                  aux patients selectionnés seront définitivement supprimées.
                </Text>
              </HStack>
            </VStack>
            <FakeBlur>
              <HStack className="w-full px-4 py-4">
                <FormButton
                  handleSubmit={handle}
                  onSubmit={onLoading}
                  onError={onError}
                  onSucess={onSucess}
                  leftIcon={undefined}
                >
                  {'Supprimer'}
                </FormButton>
              </HStack>
            </FakeBlur>
          </VStack>
        </BottomSheetModal>
      </React.Fragment>
    );
  });
