import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import React, { memo } from 'react';
import {
  SortOrder,
  usePatientsPageActions,
  usePatientsPageSelectors,
  usePatientsPageState,
} from './PatientsPageContext';
import { Pressable } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import { SortAsc, SortDesc } from 'lucide-react-native';

export const PatientListHeader: React.NamedExoticComponent = memo(() => {
  const { patientsCount, hasPatients, selectedCount } =
    usePatientsPageSelectors();
  const { sortOrder, sortBy } = usePatientsPageState();
  const { setSortOrder, clearSelection } = usePatientsPageActions();

  return (
    <React.Fragment>
      <HStack className="items-center justify-between bg-background-secondary px-4 py-2">
        <Box className="">
          {selectedCount === 0 ? (
            <Text className="font-body text-sm font-normal text-typography-primary_light">
              {hasPatients
                ? `${patientsCount} patient${patientsCount > 1 ? 's' : ''}`
                : 'Aucun patient'}
            </Text>
          ) : (
            <HStack className="items-center gap-2">
              <Text className="font-h4 text-base font-medium text-primary-c_light">
                {`${selectedCount} selectionné${selectedCount > 1 ? 's' : ''}`}
              </Text>
              <Pressable onPress={() => clearSelection()}>
                <Text className="rounded-xl border-[1px] border-primary-border/10 px-1 font-body text-sm font-medium text-typography-primary_light">
                  Annuler
                </Text>
              </Pressable>
            </HStack>
          )}
        </Box>
        <Box>
          <Pressable
            onPress={() => {
              setSortOrder(
                sortOrder === SortOrder.DESC ? SortOrder.ASC : SortOrder.DESC
              );
            }}
          >
            <HStack>
              <Icon
                as={sortOrder === SortOrder.DESC ? SortDesc : SortAsc}
                size="md"
                className="text-primary-c_light"
              />
            </HStack>
          </Pressable>
        </Box>
      </HStack>
    </React.Fragment>
  );
});
