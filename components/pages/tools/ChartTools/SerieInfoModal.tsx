import { BottomSheetModal, FakeBlur } from '@/components/custom';
import { CardPressEffect } from '@/components/custom/motion';
import { Box } from '@/components/ui/box';
import { ButtonIcon, ButtonText } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { HStack } from '@/components/ui/hstack';
import {./FollowUpContextomponents/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import {
  AnthroSystemCodes,
  DAY_IN_MONTHS,
  DAY_IN_YEARS,
} from '@/core/constants';
import { GrowthIndicatorValueDto } from '@/core/evaluation';
import { Sex } from '@/core/shared';
import { IndicatorInterpretionBadgeUiData } from '@/src/constants/ui';
import { formatAgeWithConversion, getAnthroCodeLabel } from '@/utils';
import { BottomSheetFlashList } from '@gorhom/bottom-sheet';
import { ListRenderItemInfo } from '@shopify/flash-list';
import { Plus, Trash2 } from 'lucide-react-native';
import React, { memo, useCallback, useMemo, useState } from 'react';
import { AddEntryToSerieModal } from './next/AddEntryToSerieModal';
import { MotionBtn } from './common';
import {
  GrowthFollowUpEntry,
  useGrowthFollowUpActions,
  useGrowthFollowUpState,
} from './next/FollowUpContext';
import { SingleGrowthChartModal } from './SingleGrowthChartModal';

export interface SerieInfoModalProps {
  serieId: string;
  isVisible: boolean;
  onClose: () => void;
}

export const SerieInfoModal = memo<SerieInfoModalProps>(
  ({ isVisible, onClose, serieId }) => {
    const [showAddEntryModal, setShowAddEntryModal] = useState<boolean>(false);
    const [selectedEntryIds, setSelectedEntryIds] = useState<string[]>([]);
    const [currentEntry, setCurrentEntry] = useState<string>();
    const { deleteEntry } = useGrowthFollowUpActions();
    const { data } = useGrowthFollowUpState();
    const serie = useMemo(() => {
      const result = data.find(serie => serie.id === serieId);
      return result;
    }, [serieId, data]);

    const toggleEntrySelection = (id: string) => {
      setSelectedEntryIds(prev => {
        if (prev.includes(id)) {
          return prev.filter(item => item != id);
        }
        return [...prev, id];
      });
    };
    const renderItem = useCallback(
      ({ item, extraData }: ListRenderItemInfo<GrowthFollowUpEntry>) => {
        return (
          <FollowUpEntryCard
            data={item}
            selected={extraData.includes(item.id)}
            onPress={() => {
              if (extraData.length > 0) {
                toggleEntrySelection(item.id);
              } else {
                setCurrentEntry(item.id);
              }
            }}
            onLongPress={() => {
              toggleEntrySelection(item.id);
            }}
          />
        );
      },
      []
    );
    return (
      <React.Fragment>
        <BottomSheetModal
          isVisible={isVisible}
          onClose={onClose}
          snapPoints={['80%']}
        >
          {!serie ? (
            <VStack className="h-full bg-red-500"></VStack>
          ) : (
            <>
              <VStack className="h-full flex-1">
                <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
                  <VStack>
                    <Text className="font-h4 text-sm font-medium text-typography-primary">
                      {`${serie.name} - Suivi de croissance ${new Date(serie?.createdAt || '').getFullYear()}`}
                    </Text>
                    <Text className="font-body text-xs text-typography-primary_light">
                      Nombre de visites : {serie.entries.length}
                    </Text>
                  </VStack>
                </HStack>
                <VStack className="flex-1">
                  <BottomSheetFlashList
                    data={serie?.entries}
                    renderItem={renderItem}
                    extraData={selectedEntryIds}
                    keyExtractor={(item: GrowthFollowUpEntry) => item.id}
                    contentContainerClassName="px-2 py-3"
                    ItemSeparatorComponent={() => (
                      <Divider className="h-2 bg-transparent" />
                    )}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={() => {
                      return (
                        <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
                          <Text className="text-center font-body text-xs text-typography-primary_light">
                            Aucune visite dans ce suivi pour le moment.
                          </Text>
                          <Text className="mt-2 text-center font-body text-xs text-typography-primary_light">
                            Ajoutez votre première visite pour commencer le suivi de croissance.
                          </Text>
                        </VStack>
                      );
                    }}
                  />
                </VStack>

                <FakeBlur>
                  <HStack className="w-full gap-2 px-4 py-4">
                    {selectedEntryIds.length > 0 && (
                      <MotionBtn
                        className={`h-v-10 flex-1 rounded-xl bg-red-500 ${selectedEntryIds.length === 0 ? 'bg-gray-500' : 'bg-red-500'}`}
                        onPress={() => {
                          selectedEntryIds.map(id => deleteEntry(serieId, id));
                        }}
                        disabled={selectedEntryIds.length === 0}
                      >
                        <ButtonIcon
                          as={Trash2}
                          className="text-white"
                          size={'md'}
                        />
                        <ButtonText
                          className="font-h4 text-sm font-medium text-white"
                          numberOfLines={1}
                          textBreakStrategy="highQuality"
                        >
                          Supprimer ({selectedEntryIds.length})
                        </ButtonText>
                      </MotionBtn>
                    )}

                    {selectedEntryIds.length === 0 && (
                      <MotionBtn
                        className="h-v-10 flex-grow rounded-xl bg-primary-c_light"
                        onPress={() => {
                          setShowAddEntryModal(true);
                        }}
                      >
                        <ButtonIcon
                          as={Plus}
                          className="text-white"
                          size={'md'}
                        />
                        <ButtonText className="font-h4 text-sm font-medium text-white">
                          Ajouter une visite
                        </ButtonText>
                      </MotionBtn>
                    )}
                  </HStack>
                </FakeBlur>
              </VStack>
            </>
          )}
        </BottomSheetModal>
        <AddEntryToSerieModal
          serieId={serieId}
          serieName={serie?.name || ''}
          sex={serie?.sex || Sex.OTHER}
          isVisible={showAddEntryModal}
          entryId={currentEntry}
          onClose={() => {
            setShowAddEntryModal(false);
          }}
        />
      </React.Fragment>
    );
  }
);

interface FollowUpEntryCardProps {
  data: GrowthFollowUpEntry;
  selected: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

const FollowUpEntryCard = memo<FollowUpEntryCardProps>(
  ({ data, selected, onLongPress, onPress }) => {
    const [currentIndicator, setCurrentIndicator] =
      useState<GrowthIndicatorValueDto | null>(null);
    const [showSinglePlotGrowthChartModal, setShowSinglePlotGrowthChartModal] =
      useState<boolean>(false);
    return (
      <React.Fragment>
        <CardPressEffect onPress={onPress} onLongPress={onLongPress}>
          <VStack
            className={`rounded-xl ${selected ? 'border-0 bg-primary-c_light/20' : 'border-l border-primary-c_light bg-background-secondary'} px-2 py-2`}
          >
            <HStack className="justify-between border-b-[0.5px] border-primary-border/5 px-2 py-1">
              <Text className="font-body text-xs font-normal text-typography-primary">
                {new Date(data.createdAt)
                  .toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                  .replace(/\b\w/g, c => c.toUpperCase())
                  .replace('.', '')}
              </Text>
              <Box className="items-center rounded-xl bg-primary-c_light/20 px-3 py-1">
                <Text className="font-light text-2xs text-primary-c_light">
                  {formatAgeWithConversion(
                    data.age_in_day,
                    DAY_IN_MONTHS,
                    DAY_IN_YEARS
                  )}
                </Text>
              </Box>
            </HStack>
            <HStack className="flex-wrap px-2 py-2">
              {data.measures.map(item => (
                <VStack className="flex-grow gap-1" key={item.code}>
                  <Text className="font-body text-2xs uppercase text-typography-primary_light">
                    {getAnthroCodeLabel(item.code as AnthroSystemCodes, true)}
                  </Text>
                  <Text className="font-h4 text-2xs font-medium text-typography-primary">
                    {item.value} {item.unit}
                  </Text>
                </VStack>
              ))}
            </HStack>
            <VStack className="mx-2 mb-1 gap-2 rounded-xl bg-background-primary px-2 py-2">
              <Text className="font-body text-2xs uppercase text-typography-primary_light">
                Indicateurs de croissance
              </Text>
              <HStack className="flex-wrap gap-2">
                {data.indicators
                  .filter(item => item.reference.sourceType === 'growth_curve')
                  .map(item => {
                    const uiData =
                      IndicatorInterpretionBadgeUiData[item.valueRange];
                    return (
                      <Pressable
                        key={item.code}
                        onPress={() => {
                          setCurrentIndicator(item);
                          setShowSinglePlotGrowthChartModal(true);
                        }}
                      >
                        <Box className={`${uiData.color} rounded-sm px-1 py-1`}>
                          <Text
                            className={`font-h4 text-2xs ${uiData.textColor}`}
                          >
                            {getAnthroCodeLabel(
                              item.code as AnthroSystemCodes,
                              true
                            )}
                            {': '}
                            {uiData.label}
                          </Text>
                        </Box>
                      </Pressable>
                    );
                  })}
              </HStack>
            </VStack>
          </VStack>
        </CardPressEffect>
        {showSinglePlotGrowthChartModal && (
          <SingleGrowthChartModal
            data={currentIndicator}
            isVisible={!!currentIndicator}
            onClose={() => {
              setShowSinglePlotGrowthChartModal(false);
              setCurrentIndicator(null);
            }}
          />
        )}
      </React.Fragment>
    );
  }
);
