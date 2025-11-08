import { BottomSheetModal, FakeBlur } from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { Plus, Trash2 } from 'lucide-react-native';
import React, { memo, useCallback, useState } from 'react';
import {
  GrowthFollowUpDataType,
  useGrowthFollowUpActions,
  useGrowthFollowUpState,
} from './FollowUpContext';
import { AddSerieModal } from './AddSerieModal';
import { SerieInfoModal } from './SerieInfoModal';
import { CardPressEffect } from '@/components/custom/motion';
import { formatAgeRange, formatPeriod, HumanDateFormatter } from '@/utils';
import { Sex } from '@/core/shared';
import { ListRenderItemInfo } from '@shopify/flash-list';
import { BottomSheetFlashList } from '@gorhom/bottom-sheet';
import { Divider } from '@/components/ui/divider';
import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { DAY_IN_MONTHS } from '@/core/constants';

interface ChartTooolDataModalProps {
  isVisible: boolean;
  onClose: () => void;
}
export const ChartToolDataModal = memo<ChartTooolDataModalProps>(
  ({ isVisible, onClose }) => {
    const { data, selectedSeriesIds } = useGrowthFollowUpState();
    const { toggleSerieSelection,deleteSeries } = useGrowthFollowUpActions();
    const [showAddSerieModal, setShowAddSerieModal] = useState<boolean>(false);
    const [currentSerieId, setCurrentSerieId] = useState<string | null>(null);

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
                Suivi anthropométrique
              </Text>
              <Pressable
                onPress={() => {
                  setShowAddSerieModal(true);
                }}
                className="rounded-xl bg-primary-c_light p-2"
              >
                <Icon as={Plus} size={'md'} className="text-white" />
              </Pressable>
            </HStack>
            <VStack className="flex-1">
              <BottomSheetFlashList
                data={data}
                renderItem={renderItem}
                keyExtractor={(item: GrowthFollowUpDataType) => item.id}
                extraData={{ selectedSeriesIds }}
                contentContainerClassName="px-1 py-3"
                ItemSeparatorComponent={() => (
                  <Divider className="h-2 bg-transparent" />
                )}
              />
            </VStack>
            <FakeBlur>
              <HStack className="w-full gap-2 px-4 py-4">
                <Button
                  className="h-v-10 flex-1 rounded-xl bg-red-500"
                  onPress={() => {
                    selectedSeriesIds.map(id => deleteSeries(id))
                  }}
                  disabled={selectedSeriesIds.length === 0}
                  
                >
                  <ButtonIcon as={Trash2} className="text-white" size={'md'} />
                  <ButtonText
                    className="font-h4 text-sm font-medium text-white"
                    numberOfLines={1}
                    textBreakStrategy="highQuality"
                  >
                    Supprimer ({selectedSeriesIds.length})
                  </ButtonText>
                </Button>
                <Button
                  className="h-v-10 flex-1 rounded-xl bg-primary-c_light"
                  onPress={() => {
                    setShowAddSerieModal(true);
                  }}
                >
                  <ButtonIcon as={Plus} className="text-white" size={'md'} />
                  <ButtonText className="font-h4 text-sm font-medium text-white">
                    Ajouter une serie
                  </ButtonText>
                </Button>
              </HStack>
            </FakeBlur>
          </VStack>
        </BottomSheetModal>

        <AddSerieModal
          isVisible={showAddSerieModal}
          onClose={() => setShowAddSerieModal(false)}
        />
        <SerieInfoModal
          serieId={currentSerieId!}
          isVisible={!!currentSerieId}
          onClose={() => setCurrentSerieId(null)}
        />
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
    return (
      <React.Fragment>
        <CardPressEffect onPress={onPress} onLongPress={onLongPress}>
          <VStack
            className={`elevation-sm w-full rounded-xl border-[0.5px] ${selected ? 'border-primary-c_light' : 'border-primary-border/5'} bg-background-secondary px-2 py-2`}
          >
            <HStack className="items-center justify-between">
              <Text className="font-h4 text-sm font-medium text-typography-primary">
                {data.name}
              </Text>
              <Box className="items-center rounded-xl bg-primary-c_light px-3 py-1">
                <Text className="font-h4 text-xs font-medium text-white">
                  {data.entries.length} entrée{data.entries.length > 1 && 's'}
                </Text>
              </Box>
            </HStack>
            <HStack className="w-full items-center justify-between pt-2">
              <VStack className="flex-grow">
                <Text className="font-body text-2xs font-normal uppercase text-typography-primary_light">
                  Période
                </Text>
                <Text className="font-h4 text-xs font-medium text-typography-primary">
                  {formatPeriod(data.createdAt, data.updatedAt)}
                </Text>
              </VStack>
              <VStack className="flex-grow">
                <Text className="font-body text-2xs font-normal uppercase text-typography-primary_light">
                  Sexe
                </Text>
                <Text className="font-h4 text-xs font-medium text-typography-primary">
                  {data.sex === Sex.FEMALE
                    ? 'Féminin'
                    : data.sex === Sex.MALE
                      ? 'Masculin'
                      : 'Sexe'}
                </Text>
              </VStack>
              <VStack className="flex-grow">
                <Text className="font-body text-2xs font-normal uppercase text-typography-primary_light">
                  Âge
                </Text>
                <Text className="font-h4 text-xs font-medium text-typography-primary">
                  {(() => {
                    const sortedEntries = data.entries.sort(
                      (a, b) => b.age_in_day - a.age_in_day
                    );
                    const min = sortedEntries[sortedEntries.length -1]?.age_in_day
                    const max = sortedEntries[0]?.age_in_day

                    return( min && max) ? formatAgeRange(min,max,DAY_IN_MONTHS) : "-" ;
                  })()}
                </Text>
              </VStack>
            </HStack>
          </VStack>
        </CardPressEffect>
      </React.Fragment>
    );
  }
);
