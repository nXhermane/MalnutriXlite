import { VStack } from '@/components/ui/vstack';
import { GROWTH_INDICATORS } from '@/src/constants/ui';
import React, { memo } from 'react';
import {
  ChartGenderFilter,
  ChartIndicatorFilter,
  useChartListActions,
  useChartListState,
} from './ChartListContext';
import { Pressable } from '@/components/ui/pressable';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { FilterChips, SearchBar } from '@/components/custom';
export const ChartToolsTopSession = memo(({}) => {
  const { showSearchBar, searchText, indicatorFilter, genderFilter } =
    useChartListState();
  const { setSearchText, setIndicatorFilter, setGenderFilter } =
    useChartListActions();
  return (
    <VStack
      className={'mb-4 gap-3 border-t-[1px] border-primary-border/5 pt-4'}
    >
      {showSearchBar && (
        <VStack className="px-4">
          <SearchBar
            fieldProps={{
              placeholder: 'Rechercher une courbe...',
              onChangeText: (text: string) => setSearchText(text),
              value: searchText,
            }}
          />
        </VStack>
      )}
      <FilterChips<ChartIndicatorFilter>
        data={[
          { label: 'Tous', value: 'all' },
          ...Object.entries(GROWTH_INDICATORS).map(item => ({
            value: item[1].tag,
            label: item[1].label,
          })),
        ]}
        value={indicatorFilter}
        onChange={value => setIndicatorFilter(value)}
        leftComponent={() => {
          return (
            <React.Fragment>
              <Pressable
                onPress={() => {
                  let gender;
                  switch (genderFilter) {
                    case ChartGenderFilter.ALL:
                      gender = ChartGenderFilter.FEMALE;
                      break;
                    case ChartGenderFilter.FEMALE:
                      gender = ChartGenderFilter.MALE;
                      break;
                    default:
                      gender = ChartGenderFilter.ALL;
                  }
                  setGenderFilter(gender);
                }}
                className="ml-4 rounded-full border-[0.5px] border-primary-c_light px-4 py-v-1"
              >
                <HStack className="items-center">
                  <Text className="font-body text-sm font-normal text-primary-c_light">
                    {genderFilter === ChartGenderFilter.ALL
                      ? 'Sexe'
                      : genderFilter === ChartGenderFilter.FEMALE
                        ? 'Féminin'
                        : genderFilter === ChartGenderFilter.MALE
                          ? 'Masculin'
                          : 'Unisexe'}
                  </Text>
                </HStack>
              </Pressable>
            </React.Fragment>
          );
        }}
      />
    </VStack>
  );
});
