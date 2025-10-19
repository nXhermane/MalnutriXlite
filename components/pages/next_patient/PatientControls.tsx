import { VStack } from '@/components/ui/vstack';
import React, { memo } from 'react';
import { FilterChips, SearchBar } from '../shared';
import { HStack } from '@/components/ui/hstack';
import {
  PatientFilterByDateRangeTag,
  PatientFilterItems,
} from '@/src/constants/ui';
import { usePatientsPage } from './PatientsPageContext';

export interface PatientControlsProps {}
export const PatientControls: React.NamedExoticComponent<PatientControlsProps> =
  memo<PatientControlsProps>(({}) => {
    const { searchText, filterTag, setSearchText, setFilterTag } = usePatientsPage();

    return (
      <React.Fragment>
        <VStack className=" w-full gap-v-2 border-t-[1px] border-b-[1px] border-primary-border/5 bg-background-secondary py-3">
          <VStack className="h-fit w-full px-4">
            <SearchBar
              fieldProps={{
                placeholder: 'Rechercher une courbe...',
                onChangeText: setSearchText,
                value: searchText,
              }}
            />
          </VStack>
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
