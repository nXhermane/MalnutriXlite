import { ActionSheetModal, BottomSheetModal } from '@/components/custom';
import { GrowthReferenceChart } from '@/components/pages/chart_detail';
import {
  GrowthRefChartAndTableCodes,
  GrowthReferenceChartDto,
} from '@/core/evaluation';
import {
  BottomSheetFlashList,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  useGrowthFollowUpActions,
  useGrowthFollowUpState,
} from './FollowUpContext';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Pressable } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import { CheckIcon, Flashlight, Plus, X } from 'lucide-react-native';
import { BottomSheet } from '@/components/ui/bottomsheet';
import { FlashList, ListRenderItemInfo } from '@shopify/flash-list';
import { Divider } from '@/components/ui/divider';
import {
  Checkbox,
  CheckboxIcon,
  CheckboxIndicator,
  CheckboxLabel,
} from '@/components/ui/checkbox';
import { ClinicalItemComponent } from '@/components/pages/patient_detail/components';
import { getSerieColor } from '@/src/constants/ui';
import { useUI } from '@/src/context';

export interface ChartModalProps {
  data: GrowthReferenceChartDto;
  isVisible: boolean;
  onClose: () => void;
}
export const ChartModal = memo<ChartModalProps>(
  ({ data, isVisible, onClose }) => {
    const { colorMode } = useUI();
    const [selectedSerieIds, setSelectedSerieIds] = useState<string[]>([]);
    const [showSelectionModal, setShowSelectionModal] =
      useState<boolean>(false);
    const { getAllIndicatorByChartCodeAndSerieId } = useGrowthFollowUpActions();
    const serieIndicators = useMemo(
      () =>
        getAllIndicatorByChartCodeAndSerieId(
          data.code as GrowthRefChartAndTableCodes
        ),
      [data.code]
    );
    const multiplePlotData = useMemo(() => {
      return serieIndicators
        .filter(item => selectedSerieIds.includes(item.id))
        .map((item, index) => {
          return {
            id: item.id,
            label: item.name,
            data: item.indicators.map(indicator => ({
              xAxis: indicator.computedValue[0],
              yAxis: indicator.computedValue[1],
              zScore: indicator.value,
              zScoreRange: indicator.valueRange,
            })),
            ui: {
              lineColor: getSerieColor(index, colorMode),
            },
          };
        });
    }, [serieIndicators, selectedSerieIds, colorMode]);

    const toggleSerieSelection = useCallback((id: string) => {
      setSelectedSerieIds(prev => {
        if (prev.includes(id)) {
          return prev.filter(val => val != id);
        }
        return [...prev, id];
      });
    }, []);

    return (
      <React.Fragment>
        <BottomSheetModal
          isVisible={isVisible}
          onClose={onClose}
          snapPoints={['95%']}
          bgClassName="bg-background-secondary"
        >
          <VStack className="h-full flex-1">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h3 text-lg font-semibold text-typography-primary">
                Courbe de croissance
              </Text>
              <Pressable
                onPress={() => {
                  setShowSelectionModal(true);
                }}
                className="rounded-full bg-primary-c_light p-2"
              >
                <Icon as={Plus} size={'md'} className="text-white" />
              </Pressable>
            </HStack>

            <BottomSheetScrollView showsVerticalScrollIndicator={false}>
              <GrowthReferenceChart
                chartData={data.data}
                chartName={''}
                code={data.code as any}
                multiplePlotData={multiplePlotData}
              />
            </BottomSheetScrollView>
          </VStack>
        </BottomSheetModal>
        <SelectPlotSerieModal
          data={serieIndicators}
          isVisible={showSelectionModal}
          onClose={() => {
            setShowSelectionModal(false);
          }}
          selectedIds={selectedSerieIds}
          toggleSelection={toggleSerieSelection}
        />
      </React.Fragment>
    );
  }
);

interface SelectPlotSerieProps {
  isVisible: boolean;
  onClose: () => void;
  selectedIds: string[];
  data: { id: string; name: string }[];
  toggleSelection: (id: string) => void;
}

const SelectPlotSerieModal = memo<SelectPlotSerieProps>(
  ({ data, isVisible, onClose, selectedIds, toggleSelection }) => {
    const renderItem = useCallback(
      ({
        index,
        item,
        extraData,
      }: ListRenderItemInfo<(typeof data)[number]>) => {
        return (
          <HStack
            className={`${extraData.includes(item.id) ? 'rounded-lg bg-primary-c_light/10' : 'rounded-lg bg-background-secondary'} p-3`}
          >
            <Checkbox
              value={item.id}
              isDisabled={false}
              isInvalid={false}
              isChecked={extraData.includes(item.id)}
              size="sm"
              onChange={(isSelected: boolean) => {
                toggleSelection(item.id);
              }}
              className="gap-4"
            >
              <CheckboxIndicator>
                <CheckboxIcon as={CheckIcon} className="text-white" />
              </CheckboxIndicator>
              <CheckboxLabel className="font-h4 text-sm font-medium text-typography-primary">
                {item.name}
              </CheckboxLabel>
            </Checkbox>
          </HStack>
        );
      },
      []
    );
    return (
      <BottomSheetModal isVisible={isVisible} onClose={onClose}>
        <VStack className="h-full">
          <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
            <Text className="font-h3 text-lg font-semibold text-typography-primary">
              Selection de serie
            </Text>
            <Pressable
              onPress={() => {
                onClose();
              }}
            >
              <Icon as={X} size={'md'} className="text-typography-primary" />
            </Pressable>
          </HStack>
          <FlashList
            data={data}
            renderItem={renderItem}
            keyExtractor={(item: any) => item.id}
            extraData={selectedIds}
            contentContainerClassName="px-1 py-1"
            ItemSeparatorComponent={() => (
              <Divider className="h-1 bg-transparent" />
            )}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => {
              return (
                <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
                  <Text className="text-center font-body text-xs text-typography-primary_light">
                    Aucune serie n'est compatible avec cette courbe pour le
                    moment.
                  </Text>
                  <Text className="mt-2 text-center font-body text-xs text-typography-primary_light">
                    Ajoutez de nouvelle entrée qui respecte les spécifications
                    de cette courbe afin de voir les series compatibles ici.
                  </Text>
                </VStack>
              );
            }}
          />
        </VStack>
      </BottomSheetModal>
    );
  }
);
