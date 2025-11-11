import { BottomSheetModal, FakeBlur } from '@/components/custom';
import { CardPressEffect } from '@/components/custom/motion';
import { Box } from '@/components/ui/box';
import { ButtonIcon, ButtonText } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { DAY_IN_MONTHS } from '@/core/constants';
import { formatAgeRange, formatPeriod } from '@/utils';
import { ListRenderItemInfo } from '@shopify/flash-list';
import { Trash2 } from 'lucide-react-native';
import React, { memo, useCallback, useState } from 'react';
import { SerieInfoModal } from './SerieInfoModal';
import { ChartListItemSexBadge } from './ChartListItem';
import { MotionBtn } from './common';
import {
  GrowthFollowUpDataType,
  useGrowthFollowUpActions,
  useGrowthFollowUpState,
} from './FollowUpContext';
import { BottomSheetFlashList } from '@gorhom/bottom-sheet';
import { AddSerieModal } from './AddSerieModal';

interface ChartTooolDataModalProps {
  isVisible: boolean;
  onClose: () => void;
}
export const ChartToolDataModal = memo<ChartTooolDataModalProps>(
  ({ isVisible, onClose }) => {
    const { data, selectedSeriesIds } = useGrowthFollowUpState();
    const { toggleSerieSelection, deleteSeries } = useGrowthFollowUpActions();
    const [showAddSerieModal, setShowAddSerieModal] = useState<boolean>(false);
    const [currentSerieId, setCurrentSerieId] = useState<string | null>(null);
    const [showSerieInfoModal, setShowSerieInfoModal] =
      useState<boolean>(false);
    const renderItem = useCallback(
      ({ item, extraData }: ListRenderItemInfo<GrowthFollowUpDataType>) => {
        return (
          <SerieItem
            data={item}
            selected={extraData.selectedSeriesIds.includes(item.id)}
            onPress={() => {
              if (extraData.selectedSeriesIds.length > 0) {
                toggleSerieSelection(item.id);
              } else {
                setCurrentSerieId(item.id);
                setShowSerieInfoModal(true);
              }
            }}
            onLongPress={() => {
              toggleSerieSelection(item.id);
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
          <VStack className="h-full flex-1">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h3 text-lg font-semibold text-typography-primary">
                Suivi de croissance
              </Text>
            </HStack>
            <VStack className="flex-1">
              <BottomSheetFlashList
                data={data}
                renderItem={renderItem}
                keyExtractor={(item: GrowthFollowUpDataType) => item.id}
                extraData={{ selectedSeriesIds }}
                contentContainerClassName="px-2 py-3"
                ItemSeparatorComponent={() => (
                  <Divider className="h-2 bg-transparent" />
                )}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={() => {
                  return (
                    <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
                      <Text className="text-center font-body text-xs text-typography-primary_light">
                        Aucune série de suivi de croissance n'est disponible
                        pour le moment.
                      </Text>
                      <Text className="mt-2 text-center font-body text-xs text-typography-primary_light">
                        Appuyez sur "Commencer un suivi" pour créer votre
                        première série de suivi.
                      </Text>
                    </VStack>
                  );
                }}
              />
            </VStack>
            <FakeBlur>
              <HStack className="w-full gap-2 px-4 py-4">
                {selectedSeriesIds.length > 0 && (
                  <MotionBtn
                    className={`h-v-10 flex-1 rounded-xl bg-red-500 ${selectedSeriesIds.length === 0 ? 'bg-gray-500' : 'bg-red-500'}`}
                    onPress={() => {
                      selectedSeriesIds.map(id => deleteSeries(id));
                    }}
                    disabled={selectedSeriesIds.length === 0}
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
                      Supprimer ({selectedSeriesIds.length})
                    </ButtonText>
                  </MotionBtn>
                )}

                {selectedSeriesIds.length === 0 && (
                  <MotionBtn
                    className="h-v-10 flex-1 rounded-xl bg-primary-c_light"
                    onPress={() => {
                      setShowAddSerieModal(true);
                    }}
                  >
                    {/* <ButtonIcon as={Plus} className="text-white" size={'md'} /> */}
                    <ButtonText className="font-h4 text-sm font-medium text-white">
                      Commencer un suivi
                    </ButtonText>
                  </MotionBtn>
                )}
              </HStack>
            </FakeBlur>
          </VStack>
        </BottomSheetModal>

        {showAddSerieModal && (
          <AddSerieModal
            isVisible={showAddSerieModal}
            onClose={() => setShowAddSerieModal(false)}
          />
        )}
        {showSerieInfoModal && (
          <SerieInfoModal
            serieId={currentSerieId!}
            isVisible={showSerieInfoModal}
            onClose={() => {
              setShowSerieInfoModal(false);
              setCurrentSerieId(null);
            }}
          />
        )}
      </React.Fragment>
    );
  }
);

interface SerieItemProps {
  data: GrowthFollowUpDataType;
  onPress: () => void;
  onLongPress: () => void;
  selected: boolean;
}

const SerieItem = memo<SerieItemProps>(
  ({ data, onPress, onLongPress, selected }) => {
    const sortedEntries = data.entries.sort(
      (a, b) => b.age_in_day - a.age_in_day
    );
    const min = sortedEntries[sortedEntries.length - 1]?.age_in_day;
    const max = sortedEntries[0]?.age_in_day;
    return (
      <React.Fragment>
        <CardPressEffect onPress={onPress} onLongPress={onLongPress}>
          <VStack
            className={`elevation-sm w-full rounded-lg border-[0.5px] ${selected ? 'border-primary-c_light' : 'border-primary-border/5'} bg-background-secondary px-3 py-2`}
          >
            <HStack className="items-center justify-between">
              <Text className="font-h4 text-sm font-medium text-typography-primary">
                {data.name}
              </Text>
              <Box className="items-center rounded-xl bg-primary-c_light px-3 py-1">
                <Text className="font-h4 text-2xs font-medium text-white">
                  {data.entries.length} entrée
                  {data.entries.length > 1 ? 's' : ''}
                </Text>
              </Box>
            </HStack>
            <HStack className="w-full items-center gap-4 pt-2">
              <Text className="font-body text-xs font-medium text-typography-primary_light">
                {formatPeriod(data.createdAt, data.updatedAt)}
              </Text>
              <Divider className="h-1 w-1 rounded-full" />
              <ChartListItemSexBadge sex={data.sex} />
              {min && max && (
                <>
                  <Divider className="h-1 w-1 rounded-full" />
                  <Text className="font-body text-xs font-medium text-typography-primary_light">
                    {formatAgeRange(min, max, DAY_IN_MONTHS)}
                  </Text>
                </>
              )}
            </HStack>
          </VStack>
        </CardPressEffect>
      </React.Fragment>
    );
  }
);
