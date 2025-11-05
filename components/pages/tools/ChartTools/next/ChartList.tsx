import { Loading } from '@/components/custom';
import { useGrowthChartRefs } from '@/src/hooks/app/next';
import { FlashList, ListRenderItemInfo } from '@shopify/flash-list';
import React, { memo, useCallback } from 'react';
import { ChartListItem } from './ChartListItem';
import { GrowthReferenceChartDto } from '@/core/evaluation';
import { Divider } from '@/components/ui/divider';

export const ChartList: React.NamedExoticComponent<any> = memo(({}) => {
  const { data, error, isLoading, refetch, isError } = useGrowthChartRefs();

  const renderItem = useCallback(({item}:ListRenderItemInfo<GrowthReferenceChartDto>) => {
    return <ChartListItem data={item} />;
  }, []);
  return (
    <React.Fragment>
      <Loading
        state={isLoading ? 'loading' : isError ? 'error' : 'empty'}
        reloadText="Recharger"
        onReload={refetch}
      />
      {data && (
        <React.Fragment>
          <FlashList
            data={data}
            renderItem={renderItem}
            keyExtractor={item => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerClassName='px-2 py-2'
            ItemSeparatorComponent={() => <Divider className='h-2 bg-transparent' />}
          />
        </React.Fragment>
      )}
    </React.Fragment>
  );
});
