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

export interface PatientControlsProps {}
export const PatientControls: React.NamedExoticComponent<PatientControlsProps> =
  memo<PatientControlsProps>(({}) => {
    const { setSearchText, setFilterTag } = usePatientsPageActions();
    const { showControls, searchText, filterTag } = usePatientsPageState();
    return (
      <React.Fragment>
        <VStack className="w-full gap-v-2 border-b-[1px] border-t-[1px] border-primary-border/5 bg-background-secondary py-3">
          {showControls && (
            <VStack className="h-fit w-full px-4">
              <SearchBar
                fieldProps={{
                  placeholder: 'Rechercher une courbe...',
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
            />
          </HStack>
        </VStack>
      </React.Fragment>
    );
  });
