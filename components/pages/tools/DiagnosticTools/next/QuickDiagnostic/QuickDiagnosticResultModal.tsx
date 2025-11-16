import { BottomSheetModal, Loading } from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { NextNutritionalAssessmentResultDto } from '@/core/evaluation';
import { X } from 'lucide-react-native';
import React, { memo } from 'react';
import { NutritionalAssessmentResult } from './NutritionalAssessmentResultDisplay';
import { BottomSheetView } from '@gorhom/bottom-sheet';

export interface QuickDiagnosticResultModalProps {
  isVisible: boolean;
  onClose: () => void;
  data: NextNutritionalAssessmentResultDto;
}

export const QuickDiagnosticResultModal: React.NamedExoticComponent<QuickDiagnosticResultModalProps> =
  memo(({ data, isVisible, onClose }) => {
    return (
      <React.Fragment>
        <BottomSheetModal
          isVisible={isVisible}
          onClose={() => onClose()}
          enableDynamicSizing={true}
          stackBehavior='push'
        >
          <BottomSheetView>
            <VStack className="h-full flex-1 pb-8">
              <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
                <Text className="font-h3 text-lg font-semibold text-typography-primary">
                  Résultats d'évaluation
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
                <NutritionalAssessmentResult data={data} />
              )}
            </VStack>
          </BottomSheetView>
        </BottomSheetModal>
      </React.Fragment>
    );
  });
