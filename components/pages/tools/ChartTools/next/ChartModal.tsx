import { BottomSheetModal } from '@/components/custom';
import { GrowthReferenceChart } from '@/components/pages/chart_detail';
import { GrowthReferenceChartDto } from '@/core/evaluation';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import React, { memo } from 'react';
import { useGrowthFollowUpState } from './FollowUpContext';

export interface ChartModalProps {
  data: GrowthReferenceChartDto;
  isVisible: boolean;
  onClose: () => void;
}
export const ChartModal = memo<ChartModalProps>(
  ({ data, isVisible, onClose }) => {
    const {data: growthUpData} = useGrowthFollowUpState()
    
    const selectCompatibleGrowthSerie = () => {
      
    }
    return (
      <BottomSheetModal
        isVisible={isVisible}
        onClose={onClose}
        snapPoints={[ '95%']}
        bgClassName='bg-background-secondary'
      >
        <BottomSheetScrollView showsVerticalScrollIndicator={false}>
          <GrowthReferenceChart
            chartData={data.data}
             chartName={''}
            code={data.code as any}
          />
        </BottomSheetScrollView>
      </BottomSheetModal>
    );
  }
);
