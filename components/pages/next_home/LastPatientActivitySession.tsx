import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import React, { memo, useMemo } from 'react';
import { AggregateID } from '@/core/shared';
import { PatientInteractionType } from '@/src/store/patientUiInteraction';
import { useSelector } from 'react-redux';
import { RootState } from '@/src/store';
import { useAsyncData } from '@/src/hooks';
import { usePediatricApp } from '@/adapter';
import { Loading } from '@/components/custom';
import { statusColorMap } from '../next_patient/PatientListItem';
import {
  Avatar,
  AvatarBadge,
  AvatarFallbackText,
} from '@/components/ui/avatar';
import {
  PatientItemStatus,
  usePatientStatus,
} from '@/src/hooks/pages/next_patients';
import { HumanDateFormatter } from '@/utils';
import { Divider } from '@/components/ui/divider';
import { Spinner } from '@/components/ui/spinner';
import { Center } from '@/components/ui/center';
import { Pressable } from '@/components/ui/pressable';
import { router } from 'expo-router';
import { Icon } from '@/components/ui/icon';
import { ChevronRight } from 'lucide-react-native';

export const LastPatientActivitySession: React.NamedExoticComponent = memo(
  () => {
    const patientLastActivity = useSelector(
      (state: RootState) => state.patientUiInteractionsReducer
    );
    const lastPatientActivity = useMemo(() => {
      return patientLastActivity.slice(0, 3);
    }, [patientLastActivity]);

    return (
      <React.Fragment>
        <VStack className="w-full flex-1">
          <HStack className="items-center justify-between px-4 py-2">
            <Text className="font-h4 text-base font-medium">
              Activité récente
            </Text>
            <Pressable
              onPress={() => {
                router.push('/(tabs)/next_patient');
              }}
            >
              <HStack className="items-center">
                <Text className="font-h4 text-xs font-medium text-primary-c_light">
                  Tous les patients
                </Text>
                <Icon
                  as={ChevronRight}
                  className="-mb-1 h-4 w-3 text-primary-c_light"
                />
              </HStack>
            </Pressable>
          </HStack>
          <VStack className="px-2 py-2">
            {lastPatientActivity.length === 0 ? (
              <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
                <Text className="text-center font-body text-xs text-typography-primary_light">
                  Aucune activité pour le moment.
                </Text>
                <Text className="mt-2 text-center font-body text-xs text-typography-primary_light">
                  Ajoutez un nouveau patient pour le voir apparaître ici.
                </Text>
              </VStack>
            ) : (
              lastPatientActivity
                .slice(0, 3)
                .map((value, index) => (
                  <LastPatientActivityItem
                    key={value.id}
                    patientId={value.id}
                    date={new Date(value.date)}
                    lastActivityType={value.lastInteraction}
                    position={
                      lastPatientActivity.length === 1
                        ? 'single'
                        : index === 0
                          ? 'start'
                          : index === lastPatientActivity.length - 1
                            ? 'end'
                            : 'mid'
                    }
                  />
                ))
            )}
          </VStack>
        </VStack>
      </React.Fragment>
    );
  }
);

interface LastPatientActivityItemProps {
  patientId: AggregateID;
  position: 'mid' | 'start' | 'end' | 'single';
  lastActivityType: PatientInteractionType;
  date: Date;
}
const lastActivityTypeMap = (activity: PatientInteractionType) => {
  switch (activity) {
    case PatientInteractionType.ADDED:
      return 'Patient ajouté';
    case PatientInteractionType.ADD_DATA:
      return 'Donnée ajoutée';
    case PatientInteractionType.VIEW:
      return 'Patient consulté';
    default:
      return 'Aucune';
  }
};

const LastPatientActivityItem: React.NamedExoticComponent<LastPatientActivityItemProps> =
  memo(({ patientId, date, lastActivityType, position }) => {
    const { patientService } = usePediatricApp();
    const { data, error, onError, onLoading, refresh } =
      useAsyncData(async () => {
        const result = await patientService.get({ id: patientId });
        if ('data' in result) {
          return result.data[0];
        } else {
          throw new Error(JSON.parse(result.content));
        }
      }, [patientService]);

    const { status, onLoading: onStatusLoading } = usePatientStatus(patientId);

    if (onLoading || !data) {
      return <Loading />;
    }

    return (
      <React.Fragment>
        <Pressable
          onPress={() => {
            router.push({
              pathname: '/[patientdetail]',
              params: {
                patientdetail: patientId,
              },
            });
          }}
        >
          <HStack
            className={`elevation-sm h-v-14 items-center justify-between border-[0.5px] border-primary-border/10 ${position === 'start' ? 'rounded-s-xl' : position === 'end' ? 'rounded-e-xl border-t-0' : position === 'mid' ? 'border-t-0' : 'rounded-xl'} bg-background-secondary px-2 py-2`}
          >
            <HStack className="items-center gap-2">
              <Avatar className="h-10 w-10 rounded-full bg-primary-c_light">
                <AvatarFallbackText className="font-h3 text-base font-semibold text-white">
                  {data.name}
                </AvatarFallbackText>
                {status != PatientItemStatus.NO_FOLLOW && (
                  <AvatarBadge
                    className={`border-0 ${statusColorMap[status]}`}
                  />
                )}
                {onStatusLoading && (
                  <AvatarBadge className="items-center justify-center border-0 bg-background-secondary">
                    <Spinner />
                  </AvatarBadge>
                )}
              </Avatar>
              <VStack>
                <Text className="font-h4 text-base font-medium text-typography-primary">
                  {data.name}
                </Text>
                <HStack className="items-center gap-1">
                  <Text className="font-light text-xs font-normal text-typography-primary_light">
                    {HumanDateFormatter.formatAgeInMonths(data.birthday)}
                  </Text>
                  <Divider className="h-1 w-1 rounded-full bg-typography-primary_light" />
                  <Text className="font-light text-xs font-normal text-typography-primary_light">
                    {lastActivityTypeMap(lastActivityType)}
                  </Text>
                </HStack>
              </VStack>
            </HStack>
            <Center>
              <Text className="font-light text-2xs text-typography-primary_light">
                {HumanDateFormatter.toRelativeDate(date.toISOString())}
              </Text>
            </Center>
          </HStack>
        </Pressable>
      </React.Fragment>
    );
  });
