import React, { memo, useEffect, useState } from 'react';
import {
  AgeRangeFilter,
  GenderFilter,
  SortBy,
  SortOrder,
  usePatientsPageActions,
  usePatientsPageState,
} from './PatientsPageContext';
import { BottomSheetModal } from '@/components/custom';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { VStack } from '@/components/ui/vstack';
import { PatientFilterByDateRangeTag } from '@/src/constants/ui';
import { Text } from '@/components/ui/text';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import { X } from 'lucide-react-native';
import { Center } from '@/components/ui/center';

export const PatientFilterModal: React.NamedExoticComponent = memo(() => {
  const [isVisible, setVisible] = useState<boolean>(false);
  const { filterTag, ageRangeFilter, genderFilter, sortOrder, sortBy } =
    usePatientsPageState();
  const {
    setAgeRangeFilter,
    setGenderFilter,
    setSortOrder,
    setSortBy,
    setFilterTag,
  } = usePatientsPageActions();
  useEffect(() => {
    if (filterTag === PatientFilterByDateRangeTag.EXTRA_FILTER) {
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [filterTag]);

  return (
    <React.Fragment>
      <BottomSheetModal
        isVisible={isVisible}
        onClose={() => {
          setVisible(false);
          // setFilterTag(PatientFilterByDateRangeTag.ALL);
        }}
        snapPoints={['70%']}
      >
        <BottomSheetScrollView
          className="h-full w-full flex-1"
          showsVerticalScrollIndicator={false}
        >
          <VStack>
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h3 text-lg font-semibold text-typography-primary">
                Filtres avancés
              </Text>
              <Pressable
                onPress={() => {
                  setVisible(false);
                }}
              >
                <Icon as={X} size={'md'} className="text-typography-primary" />
              </Pressable>
            </HStack>
            <VStack>
              <VStack className="px-4 py-2">
                <HStack className="items-center justify-between pb-2">
                  <Text className="font-h4 text-base font-medium text-typography-primary">
                    Tranche d'âge
                  </Text>
                </HStack>
                <HStack className="flex-wrap justify-center gap-4">
                  {Object.values(AgeRangeFilter).map((item, index) => {
                    return (
                      <FilterItem
                        isSelected={item === ageRangeFilter}
                        label={item === 'all' ? 'Tous' : `${item} mois`}
                        onPress={() => {
                          setAgeRangeFilter(item);
                        }}
                      />
                    );
                  })}
                </HStack>
              </VStack>
              <VStack className="px-4 py-2">
                <HStack className="items-center justify-between pb-2">
                  <Text className="font-h4 text-base font-medium text-typography-primary">
                    Par Sexe
                  </Text>
                  <Pressable onPress={() => setGenderFilter(GenderFilter.ALL)}>
                    <Text className="rounded-xl border-[1px] border-primary-border/10 px-2 py-1 font-body text-xs font-medium text-typography-primary_light">
                      Annuler
                    </Text>
                  </Pressable>
                </HStack>
                <HStack className="flex-wrap justify-center gap-4">
                  <FilterItem
                    isSelected={GenderFilter.MALE === genderFilter}
                    label={'Masculin'}
                    onPress={() => {
                      setGenderFilter(GenderFilter.MALE);
                    }}
                  />
                  <FilterItem
                    isSelected={GenderFilter.FEMALE === genderFilter}
                    label={'Féminin'}
                    onPress={() => {
                      setGenderFilter(GenderFilter.FEMALE);
                    }}
                  />
                </HStack>
              </VStack>
            </VStack>
          </VStack>
          <VStack>
            <HStack className="mt-2 items-center justify-between border-b-[1px] border-t-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h3 text-lg font-semibold text-typography-primary">
                Tries avancés
              </Text>
            </HStack>
            <VStack>
              <VStack className="px-4 py-2">
                <HStack className="items-center justify-between pb-2">
                  <Text className="font-h4 text-base font-medium text-typography-primary">
                    Ordre
                  </Text>
                </HStack>
                <HStack className="flex-wrap justify-center gap-4">
                  <FilterItem
                    isSelected={SortOrder.ASC === sortOrder}
                    label={'Croissant'}
                    onPress={() => {
                      setSortOrder(SortOrder.ASC);
                    }}
                  />
                  <FilterItem
                    isSelected={SortOrder.DESC === sortOrder}
                    label={'Décroissant'}
                    onPress={() => {
                      setSortOrder(SortOrder.DESC);
                    }}
                  />
                </HStack>
              </VStack>
              <VStack className="px-4 py-2">
                <HStack className="items-center justify-between pb-2">
                  <Text className="font-h4 text-base font-medium text-typography-primary">
                    Trier par
                  </Text>
                </HStack>
                <HStack className="flex-wrap justify-center gap-4">
                  <FilterItem
                    isSelected={SortBy.CREATED_AT === sortBy}
                    label={'Date'}
                    onPress={() => {
                      setSortBy(SortBy.CREATED_AT);
                    }}
                  />
                  <FilterItem
                    isSelected={SortBy.BIRTHDAY === sortBy}
                    label={'Âge'}
                    onPress={() => {
                      setSortBy(SortBy.BIRTHDAY);
                    }}
                  />

                  <FilterItem
                    isSelected={SortBy.NAME === sortBy}
                    label={'Nom'}
                    onPress={() => {
                      setSortBy(SortBy.NAME);
                    }}
                  />
                </HStack>
              </VStack>
            </VStack>
          </VStack>
        </BottomSheetScrollView>
      </BottomSheetModal>
    </React.Fragment>
  );
});

interface FilterItemProps {
  isSelected?: boolean;
  onPress?: () => void;
  label?: string;
}

export const FilterItem: React.NamedExoticComponent<FilterItemProps> =
  memo<FilterItemProps>(({ isSelected, onPress, label = 'item' }) => {
    return (
      <React.Fragment>
        <Pressable onPress={onPress && onPress}>
          <HStack
            className={`w-36 rounded-lg border-[0.5px] border-primary-border/20 bg-background-secondary px-4 py-3 ${isSelected ? 'border-[1px] border-primary-c bg-primary-c dark:bg-primary-c/70' : 'bg-background-secondary'}`}
          >
            <Center className="flex-1">
              <Text className="font-body text-sm font-normal text-typography-primary_light">
                {label}
              </Text>
            </Center>
          </HStack>
        </Pressable>
      </React.Fragment>
    );
  });
