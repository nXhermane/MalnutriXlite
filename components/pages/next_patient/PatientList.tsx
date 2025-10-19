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

export const PatientList: React.NamedExoticComponent = memo(() => {
  const { setLoading, setPatients } = usePatientsPageActions();
  const { filteredPatients } = usePatientsPageSelectors();
  const { loading } = usePatientsPageState();
  const { data, error, isLoading, refetch } = usePatients();
  useEffect(() => {
    uiBus.on('patient:list:update', async () =>
      refetch({ cancelRefetch: false })
    );
    setLoading(isLoading);
    if (data != undefined) setPatients(data);
    return () =>
      uiBus.off('patient:list:update', async () =>
        refetch({ cancelRefetch: false })
      );
  }, [isLoading, data]);

  return (
    <React.Fragment>
      <VStack className="flex-1 bg-background-primary">
        <PatientListHeader />
        <FlatList
          refreshing={loading}
          className={'px-2 pt-4'}
          contentContainerClassName="pb-v-8"
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews
          data={filteredPatients}
          keyExtractor={(item, index) => item.id.toString()}
          renderItem={({ item, index }) => (
            <FadeInCardY delayNumber={index + 3}>
              <PatientListItem data={item} />
            </FadeInCardY>
          )}
          ListEmptyComponent={() => {
            if (loading) return <Loading />;
            return (
              <SessionEmpty
                message={
                  'Aucun patient pour le moment.Veillez ajouter un patient.'
                }
                iconName={'UserLock'}
              />
            );
          }}
          ItemSeparatorComponent={() => <Box className={'h-v-3'} />}
          showsVerticalScrollIndicator={false}
        />
      </VStack>
    </React.Fragment>
  );
});
