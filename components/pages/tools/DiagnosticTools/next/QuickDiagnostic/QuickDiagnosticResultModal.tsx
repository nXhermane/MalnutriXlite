import { BottomSheetModal, Loading } from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { NutritionalAssessmentResultDto } from '@/core/evaluation';
import { X } from 'lucide-react-native';
import React, { memo } from 'react';
import { GlobalDiagnosticResultCard } from '../../GlobalDiagnosticResult';

export interface QuickDiagnosticResultModalProps {
  isVisible: boolean;
  onClose: () => void;
  data: NutritionalAssessmentResultDto;
}

export const QuickDiagnosticResultModal: React.NamedExoticComponent<QuickDiagnosticResultModalProps> =
  memo(({ data, isVisible, onClose }) => {
    return (
      <React.Fragment>
        <BottomSheetModal
          isVisible={isVisible}
          onClose={() => onClose()}
          snapPoints={['85%']}
        >
          <VStack className="h-full flex-1">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h3 text-lg font-semibold text-typography-primary">
                Diagnostic Nutritionnel
              </Text>
              <Pressable
                onPress={() => {
                  onClose();
                }}
                className="rounded-full bg-background-secondary p-2"
              >
                <Icon as={X} size={'md'} className="text-typography-primary" />
              </Pressable>
            </HStack>
            {data === null ? (
              <Loading />
            ) : (
              <VStack className="gap-2 px-4">
              
              </VStack>
            )}
          </VStack>
        </BottomSheetModal>
      </React.Fragment>
    );
  });
