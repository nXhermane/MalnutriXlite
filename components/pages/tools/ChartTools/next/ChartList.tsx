import { Loading } from '@/components/custom';
import { useGrowthChartRefs } from '@/src/hooks/app/next';
import { FlashList, ListRenderItemInfo } from '@shopify/flash-list';
import React, { memo, useCallback, useEffect } from 'react';
import { ChartListItem } from './ChartListItem';
import { GrowthReferenceChartDto } from '@/core/evaluation';
import { Divider } from '@/components/ui/divider';
import { useChartListActions, useChartListSelectors, useChartListState } from './ChartListContext';

export const ChartList: React.NamedExoticComponent<any> = memo(({}) => {
  const { setCharts,setError,setLoading} = useChartListActions();
  const { filteredCharts, } = useChartListSelectors();
  const {loading,error} = useChartListState()
  const { data, isLoading, refetch, isError } = useGrowthChartRefs();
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
        state={(isLoading || loading)? 'loading' : (isError ||error != null) ? 'error' : 'empty'}
        reloadText="Recharger"
        onReload={refetch}
      />
      <React.Fragment>
        <FlashList
          data={filteredCharts}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerClassName="px-2 py-2"
          ItemSeparatorComponent={() => (
            <Divider className="h-2 bg-transparent" />
          )}
        />
      </React.Fragment>
    </React.Fragment>
  );
});
