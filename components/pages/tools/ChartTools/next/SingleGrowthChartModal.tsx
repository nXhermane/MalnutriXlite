import { BottomSheetModal, Loading } from '@/components/custom';
import { GrowthReferenceChart } from '@/components/pages/chart_detail';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { GrowthIndicatorValueDto } from '@/core/evaluation';
import { useToast } from '@/src/context';
import { useGrowthCharts } from '@/src/hooks';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { X } from 'lucide-react-native';
import React, { memo, useEffect } from 'react';

export interface SingleGrowthChartModalProps {
  data: GrowthIndicatorValueDto | null;
  isVisible: boolean;
  onClose: () => void;
}

export const SingleGrowthChartModal = memo<SingleGrowthChartModalProps>(
  ({ data, isVisible, onClose }) => {
    const toast = useToast();
    const {
      data: growthCharts,
      error,
      onLoading,
    } = useGrowthCharts({ code: data?.reference.source });

    useEffect(() => {
      if (error) {
        toast.show(
          'Error',
          'Erreur de chargement de la courbe de reference.',
          `Une Erreur technique s'est produite. Veillez ressayer. ${error}`
        );
      }
    }, [error]);

    return (
      <React.Fragment>
        <BottomSheetModal
          isVisible={isVisible}
          onClose={onClose}
          snapPoints={['80%']}
          bgClassName='bg-background-secondary'
        >
          <Loading state={onLoading ? 'loading' : error ? 'error' : 'empty'} />
          {data && !onLoading && (
            <VStack className="h-full flex-1">
              <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
                <Text className="font-h4 text-lg font-medium text-typography-primary">
                  Courbe de croissance
                </Text>
                <Pressable onPress={() => onClose()}>
                  <Icon
                    as={X}
                    size={'md'}
                    className="text-typography-primary"
                  />
                </Pressable>
              </HStack>
              <BottomSheetScrollView showsVerticalScrollIndicator={false}>
                <GrowthReferenceChart
                  chartData={growthCharts[0]?.data || []}
                  chartName={''}
                  code={data.reference.source}
                  singlePlotteData={{
                    xAxis: data.computedValue[0],
                    yAxis: data.computedValue[1],
                    zScore: data.value,
                    zScoreRange: data.valueRange,
                  }}

                />
              </BottomSheetScrollView>
            </VStack>
          )}
        </BottomSheetModal>
      </React.Fragment>
    );
  }
);
