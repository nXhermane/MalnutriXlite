import { BottomSheetDragIndicator } from '@/components/ui/bottomsheet';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { DataFieldReferenceDto } from '@/core/evaluation';
import { useUI } from '@/src/context';
import React, { useCallback, useRef } from 'react';
import colors from 'tailwindcss/colors';
import { BottomSheetModal } from '@/components/custom';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';

export interface ClinicalDataFieldSelectorModalProps {
  selectedFields: string[];
  fields: DataFieldReferenceDto[];
  onSelect: (code: string) => void;
  isVisible: boolean;
  onClose?: () => void;
}

export const ClinicalDataFieldSelectorModal: React.FC<
  ClinicalDataFieldSelectorModalProps
> = ({ fields, isVisible, onSelect, selectedFields, onClose }) => {
  const renderItem = useCallback(
    ({ item }: { item: DataFieldReferenceDto }) => {
      return (
        <Pressable
          onPress={() => {
            onSelect(item.code);
          }}
        >
          <HStack
            className={`w-full rounded-xl bg-background-secondary p-3 ${
              selectedFields.includes(item.code)
                ? 'border-[1px] border-primary-c_light/50 bg-primary-c_light/10'
                : ''
            }`}
          >
            <Text>{item.label}</Text>
          </HStack>
        </Pressable>
      );
    },
    [selectedFields]
  );

  return (
    <React.Fragment>
      <BottomSheetModal
        onClose={() => onClose && onClose()}
        snapPoints={['60%']}
        isVisible={isVisible}
      >
        <BottomSheetFlatList
          data={fields}
          renderItem={renderItem}
          keyExtractor={(item: any) => item.code}
          showsVerticalScrollIndicator={false}
          contentContainerClassName={'gap-1 '}
        />
      </BottomSheetModal>
    </React.Fragment>
  );
};

/**
 *
 */
