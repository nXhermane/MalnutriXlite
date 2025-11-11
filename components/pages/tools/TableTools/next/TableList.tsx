import { memo, useCallback, useEffect, useState } from 'react';
import {
  useTableListActions,
  useTableListSelectors,
  useTableListState,
} from './TableListContext';
import { useGrowthTableRefs } from '@/src/hooks/app/next';
import { GrowthReferenceTableDto } from '@/core/evaluation';
import { Text } from '@/components/ui/text';
import React from 'react';
import { Loading } from '@/components/custom';
import { FlashList, ListRenderItemInfo } from '@shopify/flash-list';
import { Divider } from '@/components/ui/divider';
import { VStack } from '@/components/ui/vstack';
import { TableListItem } from './TableListItem';

export const TableList = memo(() => {
  const { setTables } = useTableListActions();
  const { filteredTables } = useTableListSelectors();
  const { loading, error } = useTableListState();
  const { data, isLoading, refetch, isError } = useGrowthTableRefs();
  useEffect(() => {
    if (data) {
      setTables(data);
    }
  }, [data]);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<GrowthReferenceTableDto>) => {
      return <TableListItem data={item} index={index} />;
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
        data={filteredTables}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-2 py-2"
        ItemSeparatorComponent={() => (
          <Divider className="h-2 bg-transparent" />
        )}
        ListEmptyComponent={() => {
          return (
            <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
              <Text className="text-center font-body text-xs text-typography-primary_light">
                Aucune courbe de croissance n'est disponible pour le moment.
              </Text>
              <Text className="mt-2 text-center font-body text-xs text-typography-primary_light">
                Commencez par ajouter des données de suivi pour générer et
                visualiser vos courbes de croissance.
              </Text>
            </VStack>
          );
        }}
      />
      {/* {showFab && <AddDataFab onPress={() => setShowChartDataModal(true)} />}
          <ChartToolDataModal
            isVisible={showChartDataModal}
            onClose={() => setShowChartDataModal(false)}
          /> */}
    </React.Fragment>
  );
});
