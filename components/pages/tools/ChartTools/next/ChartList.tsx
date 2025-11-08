import { Loading } from '@/components/custom';
import { useGrowthChartRefs } from '@/src/hooks/app/next';
import { FlashList, ListRenderItemInfo } from '@shopify/flash-list';
import React, { memo, useCallback, useEffect, useState } from 'react';
import { ChartListItem } from './ChartListItem';
import { GrowthReferenceChartDto } from '@/core/evaluation';
import { Divider } from '@/components/ui/divider';
import {
  useChartListActions,
  useChartListSelectors,
  useChartListState,
} from './ChartListContext';
import { Fab, FabIcon } from '@/components/ui/fab';
import { Plus } from 'lucide-react-native';
import { motify } from 'moti';
import { ChartToolDataModal } from './ChartToolDataModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GrowthFollowUpState, useGrowthFollowUpActions, useGrowthFollowUpState } from './FollowUpContext';
const GROWTH_UP_STATE_KEY = 'growth_up_state_data';
export const ChartList: React.NamedExoticComponent<any> = memo(({}) => {
  const { setCharts, setError, setLoading } = useChartListActions();
  const [showFab, setShowFab] = useState<boolean>(true);
  const [showChartDataModal, setShowChartDataModal] = useState<boolean>(false);
  const { filteredCharts } = useChartListSelectors();
  const { loading, error } = useChartListState();
  const { data, isLoading, refetch, isError } = useGrowthChartRefs();
  const { data: growthUpData } = useGrowthFollowUpState();
  const {setData} = useGrowthFollowUpActions()
  useEffect(() => {
    if (data) {
      setCharts(data);
    }
  }, [data]);


  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<GrowthReferenceChartDto>) => {
      return <ChartListItem data={item} />;
    },
    []
  );
  return (
    <React.Fragment>
      <Loading
        state={
          isLoading || loading
            ? 'loading'
            : isError || error != null
              ? 'error'
              : 'empty'
        }
        reloadText="Recharger"
        onReload={refetch}
      />

      <FlashList
        data={filteredCharts}
        renderItem={renderItem}
        onScrollBeginDrag={() => setShowFab(false)}
        onScrollEndDrag={() => setShowFab(true)}
        keyExtractor={item => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-2 py-2"
        ItemSeparatorComponent={() => (
          <Divider className="h-2 bg-transparent" />
        )}
      />
      {showFab && <AddDataFab onPress={() => setShowChartDataModal(true)} />}
      <ChartToolDataModal
        isVisible={showChartDataModal}
        onClose={() => setShowChartDataModal(false)}
      />
    </React.Fragment>
  );
});

const AddDataFab = memo<{ onPress: () => void }>(({ onPress }) => {
  const MotiFab = motify(Fab)();

  return (
    <React.Fragment>
      <MotiFab
        from={{
          translateY: 50,
          opacity: 0.1,
        }}
        animate={{
          translateY: 0,
          opacity: 1,
        }}
        transition={{
          type: 'spring',
          duration: 500,
        }}
        exit={{ translateY: -50 }}
        exitTransition={{
          type: 'timing',
          delay: 300,
        }}
        className="bg-primary-c_light"
        onPress={onPress}
      >
        <FabIcon as={Plus} size={'md'} className="text-white" />
      </MotiFab>
    </React.Fragment>
  );
});
