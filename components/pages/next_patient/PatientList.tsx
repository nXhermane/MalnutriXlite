import React, { memo, useCallback, useEffect } from 'react';
import {
  usePatientsPageActions,
  usePatientsPageSelectors,
  usePatientsPageState,
} from './PatientsPageContext';

import { VStack } from '@/components/ui/vstack';
import { PatientListHeader } from './PatientListHeader';
import { PatientListItem } from './PatientListItem';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Loading } from '@/components/custom';
import { usePatients } from '@/src/hooks/app/next';
import { uiBus } from '@/uiBus';
import { PatientDto } from '@/core/patient';
import {
  FlashList,
  ListRenderItemInfo,
} from '@shopify/flash-list';

export const PatientList: React.NamedExoticComponent = memo(() => {
  const { setLoading, setPatients } = usePatientsPageActions();
  const { filteredPatients } = usePatientsPageSelectors();
  const { loading } = usePatientsPageState();
  const { data, error, isLoading, refetch } = usePatients();

  useEffect(() => {
    const handleUpdate = async () => refetch({ cancelRefetch: false });
    uiBus.on('patient:list:update', handleUpdate);
    return () => uiBus.off('patient:list:update', handleUpdate);
  }, [refetch]);

  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading]);

  useEffect(() => {
    if (data != undefined) {
      setPatients(data);
    }
  }, [data]);

  return (
    <React.Fragment>
      <VStack className="flex-1 bg-background-primary">
        <PatientListHeader />
        {loading ? (
          <Loading />
        ) : (
          <PatientListFlashList data={filteredPatients} />
        )}
      </VStack>
    </React.Fragment>
  );
});

export interface PatientListFlashListProps {
  data: PatientDto[];
}

export const PatientListFlashList: React.NamedExoticComponent<PatientListFlashListProps> =
  memo(({ data }) => {
    const renderItem = useCallback(
      ({ item, index }: ListRenderItemInfo<PatientDto>) => {
        return <PatientListItem data={item} />;
      },
      []
    );

    return (
      <FlashList
        className={'px-2 pt-4'}
        contentContainerClassName="pb-v-8"
        removeClippedSubviews
        data={data}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={() => {
          return (
            <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
              <Text className="text-center font-body text-xs text-typography-primary_light">
                Aucune activité pour le moment.
              </Text>
              <Text className="mt-2 text-center font-body text-xs text-typography-primary_light">
                Ajoutez un nouveau patient pour le voir apparaître ici.
              </Text>
            </VStack>
          );
        }}
        ItemSeparatorComponent={() => <Box className={'h-v-3'} />}
        showsVerticalScrollIndicator={false}
      />
    );
  });
