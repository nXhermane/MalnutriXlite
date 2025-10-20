import React, { memo, useEffect } from 'react';
import {
  usePatientsPageActions,
  usePatientsPageSelectors,
  usePatientsPageState,
} from './PatientsPageContext';

import { VStack } from '@/components/ui/vstack';
import { PatientListHeader } from './PatientListHeader';
import { FlatList } from '@/components/ui/flat-list';
import { FadeInCardY } from '@/components/custom/motion';
import { PatientListItem } from './PatientListItem';
import { SessionEmpty } from '../home/shared/SessionEmpty';
import { Box } from '@/components/ui/box';
import { Loading } from '@/components/custom';
import { usePatients } from '@/src/hooks/app/next';
import { uiBus } from '@/uiBus';
import { PatientDto } from '@/core/patient';

export const PatientList: React.NamedExoticComponent = memo(() => {
  const { setLoading, setPatients } = usePatientsPageActions();
  const { filteredPatients } = usePatientsPageSelectors();
  const { loading } = usePatientsPageState();
  const { data, error, isLoading, refetch } = usePatients();

  // Separate useEffect for uiBus to avoid re-registering on every data change
  useEffect(() => {
    const handleUpdate = async () => refetch({ cancelRefetch: false });
    uiBus.on('patient:list:update', handleUpdate);
    return () => uiBus.off('patient:list:update', handleUpdate);
  }, [refetch]);
// Dans PatientList
console.log('🔄 PatientList render', { 
  dataLength: data?.length, 
  isLoading, 
  filteredLength: filteredPatients.length 
});
  // Separate useEffect for loading state
  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading]);

  // Separate useEffect for data updates
  useEffect(() => {
    if (data != undefined && data.length !=0) {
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
    // Dans PatientListFlashList
    console.log('📋 FlatList render', { dataLength: data.length });
    return (
      <FlatList
        className={'px-2 pt-4'}
        contentContainerClassName="pb-v-8"
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews
        data={data}
        keyExtractor={(item, index) => item.id.toString()}
        renderItem={({ item, index }) => (
          <FadeInCardY delayNumber={index + 3}>
            <PatientListItem data={item} />
          </FadeInCardY>
        )}
        ListEmptyComponent={() => {
          return (
            <SessionEmpty
              message={
                'Aucun patient pour le moment. Veuillez ajouter un patient.'
              }
              iconName={'UserLock'}
            />
          );
        }}
        ItemSeparatorComponent={() => <Box className={'h-v-3'} />}
        showsVerticalScrollIndicator={false}
      />
    );
  });
