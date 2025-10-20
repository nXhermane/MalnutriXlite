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
import { X, RotateCcw, Check } from 'lucide-react-native';
import { Center } from '@/components/ui/center';
import { Button, ButtonText } from '@/components/ui/button';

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

  // État temporaire pour les filtres en cours de modification
  const [tempFilters, setTempFilters] = useState({
    ageRangeFilter,
    genderFilter,
    sortOrder,
    sortBy,
  });

  useEffect(() => {
    if (filterTag === PatientFilterByDateRangeTag.EXTRA_FILTER) {
      setVisible(true);
      // Initialiser l'état temporaire avec les valeurs actuelles du contexte
      setTempFilters({
        ageRangeFilter,
        genderFilter,
        sortOrder,
        sortBy,
      });
    } else {
      setVisible(false);
    }
  }, [filterTag]);

  // Fonction pour vérifier si des changements ont été apportés
  const hasChanges = () => {
    return (
      tempFilters.ageRangeFilter !== ageRangeFilter ||
      tempFilters.genderFilter !== genderFilter ||
      tempFilters.sortOrder !== sortOrder ||
      tempFilters.sortBy !== sortBy
    );
  };

  const handleResetAll = () => {
    setTempFilters({
      ageRangeFilter: AgeRangeFilter.ALL,
      genderFilter: GenderFilter.ALL,
      sortBy: SortBy.CREATED_AT,
      sortOrder: SortOrder.DESC,
    });
  };

  const handleApplyFilters = () => {
    // Appliquer les changements au contexte global
    setAgeRangeFilter(tempFilters.ageRangeFilter);
    setGenderFilter(tempFilters.genderFilter);
    setSortOrder(tempFilters.sortOrder);
    setSortBy(tempFilters.sortBy);
    setVisible(false);
  };

  return (
    <React.Fragment>
      <BottomSheetModal
        isVisible={isVisible}
        onClose={() => {
          setVisible(false);
        }}
        snapPoints={['85%']}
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

            {/* Section Filtres démographiques */}
            <VStack className="px-4 py-3">
              <VStack className="space-y-4">
                <VStack>
                  <HStack className="items-center justify-between pb-2">
                    <Text className="font-h4 text-base font-medium text-typography-primary">
                      Tranche d'âge
                    </Text>
                  </HStack>
                  <HStack className="flex-wrap justify-center gap-3">
                    {Object.values(AgeRangeFilter).map(item => {
                      return (
                        <FilterItem
                          key={item}
                          isSelected={item === tempFilters.ageRangeFilter}
                          label={item === 'all' ? 'Tous âges' : `${item} mois`}
                          onPress={() => {
                            setTempFilters(prev => ({
                              ...prev,
                              ageRangeFilter: item,
                            }));
                          }}
                        />
                      );
                    })}
                  </HStack>
                </VStack>

                <VStack>
                  <HStack className="items-center justify-between pb-2 pt-2">
                    <Text className="font-h4 text-base font-medium text-typography-primary">
                      Sexe
                    </Text>
                    <Pressable
                      onPress={() =>
                        setTempFilters(prev => ({
                          ...prev,
                          genderFilter: GenderFilter.ALL,
                        }))
                      }
                    >
                      <Text className="rounded-xl border-[1px] border-primary-border/10 px-2 py-1 font-body text-xs font-medium text-typography-primary_light">
                        Réinitialiser
                      </Text>
                    </Pressable>
                  </HStack>
                  <HStack className="flex-wrap justify-center gap-3">
                    <FilterItem
                      isSelected={
                        GenderFilter.MALE === tempFilters.genderFilter
                      }
                      label={'Masculin'}
                      onPress={() => {
                        setTempFilters(prev => ({
                          ...prev,
                          genderFilter: GenderFilter.MALE,
                        }));
                      }}
                    />
                    <FilterItem
                      isSelected={
                        GenderFilter.FEMALE === tempFilters.genderFilter
                      }
                      label={'Féminin'}
                      onPress={() => {
                        setTempFilters(prev => ({
                          ...prev,
                          genderFilter: GenderFilter.FEMALE,
                        }));
                      }}
                    />
                  </HStack>
                </VStack>
              </VStack>
            </VStack>

            {/* Section Options de tri */}
            <VStack>
              <HStack className="mt-2 items-center justify-between border-b-[1px] border-t-[1px] border-primary-border/5 px-4 py-3">
                <Text className="font-h3 text-lg font-semibold text-typography-primary">
                  Options de tri
                </Text>
              </HStack>
              <VStack>
                <VStack className="px-4 py-3">
                  <HStack className="items-center justify-between pb-2">
                    <Text className="font-h4 text-base font-medium text-typography-primary">
                      Ordre
                    </Text>
                  </HStack>
                  <HStack className="flex-wrap justify-center gap-3">
                    <FilterItem
                      isSelected={SortOrder.ASC === tempFilters.sortOrder}
                      label={'Croissant'}
                      onPress={() => {
                        setTempFilters(prev => ({
                          ...prev,
                          sortOrder: SortOrder.ASC,
                        }));
                      }}
                    />
                    <FilterItem
                      isSelected={SortOrder.DESC === tempFilters.sortOrder}
                      label={'Décroissant'}
                      onPress={() => {
                        setTempFilters(prev => ({
                          ...prev,
                          sortOrder: SortOrder.DESC,
                        }));
                      }}
                    />
                  </HStack>
                </VStack>
                <VStack className="px-4 py-3">
                  <HStack className="items-center justify-between pb-2">
                    <Text className="font-h4 text-base font-medium text-typography-primary">
                      Trier par
                    </Text>
                  </HStack>
                  <HStack className="flex-wrap justify-center gap-3">
                    <FilterItem
                      isSelected={SortBy.CREATED_AT === tempFilters.sortBy}
                      label={'Date'}
                      onPress={() => {
                        setTempFilters(prev => ({
                          ...prev,
                          sortBy: SortBy.CREATED_AT,
                        }));
                      }}
                    />
                    <FilterItem
                      isSelected={SortBy.BIRTHDAY === tempFilters.sortBy}
                      label={'Âge'}
                      onPress={() => {
                        setTempFilters(prev => ({
                          ...prev,
                          sortBy: SortBy.BIRTHDAY,
                        }));
                      }}
                    />
                    <FilterItem
                      isSelected={SortBy.NAME === tempFilters.sortBy}
                      label={'Nom'}
                      onPress={() => {
                        setTempFilters(prev => ({
                          ...prev,
                          sortBy: SortBy.NAME,
                        }));
                      }}
                    />
                  </HStack>
                </VStack>
              </VStack>
            </VStack>

            {/* Section Actions */}
            <VStack className="px-4 py-6">
              <VStack className="justify-between gap-4">
                <Button
                  className={`h-v-10 flex-1 rounded-xl ${hasChanges() ? 'bg-primary-c_light' : 'bg-gray-400'}`}
                  onPress={handleApplyFilters}
                  disabled={!hasChanges()}
                >
                  <Icon as={Check} size="sm" className="text-white" />
                  <ButtonText>Appliquer</ButtonText>
                </Button>
                <Button
                  variant="outline"
                  className="h-v-10 flex-1 rounded-xl"
                  onPress={handleResetAll}
                >
                  <Icon
                    as={RotateCcw}
                    size="sm"
                    className="text-typography-primary"
                  />
                  <ButtonText>Réinitialiser</ButtonText>
                </Button>
              </VStack>
              {hasChanges() && (
                <Text className="mt-2 text-center text-sm text-typography-primary_light">
                  Modifications non appliquées
                </Text>
              )}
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
            className={`w-36 rounded-lg border-[0.5px] border-primary-border/20 bg-background-secondary px-4 py-3 ${isSelected ? 'border-[1px] border-primary-c bg-primary-c_light dark:bg-primary-c/70' : 'bg-background-secondary'}`}
          >
            <Center className="flex-1">
              <Text
                className={`font-body text-sm font-normal ${isSelected ? 'text-white' : 'text-typography-primary_light'}`}
              >
                {label}
              </Text>
            </Center>
          </HStack>
        </Pressable>
      </React.Fragment>
    );
  });
