import { VStack } from '@/components/ui/vstack';
import React, { memo } from 'react';
import { FilterChips, SearchBar } from '../shared';
import { HStack } from '@/components/ui/hstack';
import {
  PatientFilterByDateRangeTag,
  PatientFilterItems,
} from '@/src/constants/ui';
import {
  usePatientsPageActions,
  usePatientsPageState,
} from './PatientsPageContext';
import { Pressable } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { Filter, ParkingSquare } from 'lucide-react-native';

export interface PatientControlsProps {}
export const PatientControls: React.NamedExoticComponent<PatientControlsProps> =
  memo<PatientControlsProps>(({}) => {
    const { setSearchText, setFilterTag, toggleExtraFilterBottomSheet } =
      usePatientsPageActions();
    const { showControls, searchText, filterTag } = usePatientsPageState();
    return (
      <React.Fragment>
        <VStack className="w-full gap-v-2 border-b-[1px] border-t-[1px] border-primary-border/5 bg-background-secondary py-3">
          {showControls && (
            <VStack className="h-fit w-full px-4">
              <SearchBar
                fieldProps={{
                  placeholder: 'Rechercher un patient...',
                  onChangeText: setSearchText,
                  value: searchText,
                }}
              />
            </VStack>
          )}
          <HStack>
            <FilterChips<PatientFilterByDateRangeTag>
              data={PatientFilterItems}
              value={filterTag}
              onChange={setFilterTag}
              leftComponent={() => {
                return (
                  <React.Fragment>
                    <Pressable
                      className="ml-4 rounded-full border-[0.5px] border-primary-c_light px-4 py-v-1"
                      onPress={() => {
                        toggleExtraFilterBottomSheet();
                      }}
                    >
                      <HStack className="items-center gap-1">
                        <Icon
                          as={Filter}
                          size={'md'}
                          className="text-primary-c_light"
                        />
                        <Text className="font-body text-sm font-normal text-primary-c_light">
                          Filtres
                        </Text>
                      </HStack>
                    </Pressable>
                  </React.Fragment>
                );
              }}
            />
          </HStack>
        </VStack>
      </React.Fragment>
    );
  });
