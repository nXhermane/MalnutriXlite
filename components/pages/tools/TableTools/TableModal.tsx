import { BottomSheetModal } from '@/components/custom';
import { GrwothReferenceTable } from '@/components/pages/table_detail';
import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { GrowthReferenceTableDto } from '@/core/evaluation';
import React, { memo, useState } from 'react';
import { FormField } from '@/components/custom/FormField';

interface TableModalProps {
  data: GrowthReferenceTableDto;
  isVisible: boolean;
  onClose: () => void;
}

export const TableModal = memo<TableModalProps>(
  ({ data, isVisible, onClose }) => {
    const [currentValue, setCurrentValue] = useState<number>(0);
    const [currentZValue, setCurrentZValue] = useState<number>(0);
    return (
      <React.Fragment>
        <BottomSheetModal
          onClose={onClose}
          snapPoints={['90%']}
          isVisible={isVisible}
        >
          <VStack className="h-full flex-1">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h3 text-lg font-semibold text-typography-primary">
                Table de croissance
              </Text>
            </HStack>
            <HStack className="gap-2 px-4">
              <FormField
                field={{
                  type: 'number',
                  default: 0,
                  label: 'Taille',
                  name: 'height',
                  placeholder: 'Entrer la taille',
                }}
                onChange={(_, value) => {
                  setCurrentValue(value as number);
                }}
                value={currentValue}
              />
              <FormField
                field={{
                  type: 'number',
                  default: 0,
                  label: 'Poids',
                  name: 'weight',
                  placeholder: 'Entrer le poids',
                }}
                onChange={(_, value) => {
                  setCurrentZValue(value as number);
                }}
                value={currentZValue}
              />
            </HStack>

            <GrwothReferenceTable
              growthTableData={data}
              currentValue={currentValue}
              currentZValue={currentZValue}
            />
          </VStack>
        </BottomSheetModal>
      </React.Fragment>
    );
  }
);
