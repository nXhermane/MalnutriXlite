import {
  CardPressEffect,
  FadeInCardY,
} from '@/components/custom/motion';
import {
  Avatar,
  AvatarBadge,
  AvatarFallbackText,
} from '@/components/ui/avatar';
import { Divider } from '@/components/ui/divider';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { PatientDto } from '@/core/patient';
import { HumanDateFormatter } from '@/utils';
import { ChevronRight } from 'lucide-react-native';
import { MotiView } from 'moti';
import React, { memo, useEffect, useState } from 'react';
import {
  usePatientsPageActions,
  usePatientsPageSelectors,
  usePatientsPageState,
} from './PatientsPageContext';
import { usePatientNutritionalDiagnostic } from '@/src/hooks/pages/next_patients';
import { DIAGNOSTIC_CODES } from '@/core/constants';
import { Spinner } from '@/components/ui/spinner';
import { router } from 'expo-router';

export interface PatientListItemProps {
  data: PatientDto;
  index?: number;
}
export enum PatientItemStatus {
  NO_FOLLOW = 'no_follow',
  NORMAL = 'normal',
  RISK = 'risk',
  ATTENTION = 'attention',
}

const statusColorMap: Record<PatientItemStatus, string> = {
  [PatientItemStatus.NO_FOLLOW]: 'bg-gray-500',
  [PatientItemStatus.NORMAL]: 'bg-blue-500',
  [PatientItemStatus.RISK]: 'bg-orange-500',
  [PatientItemStatus.ATTENTION]: 'bg-red-500',
};
export const PatientListItem: React.NamedExoticComponent<PatientListItemProps> =
  memo<PatientListItemProps>(({ data, index = 0 }) => {
    const [pressed, setPressed] = useState<boolean>(false);
    const { togglePatientSelection } = usePatientsPageActions();
    const { selectedCount } = usePatientsPageSelectors();
    const { selectedPatientIds } = usePatientsPageState();
    const isSelected = selectedPatientIds.includes(data.id.toString());
    const [status, setStatus] = useState<PatientItemStatus>(
      PatientItemStatus.NO_FOLLOW
    );
    const {
      data: diagnostic,
      onLoading,
    } = usePatientNutritionalDiagnostic(data.id);
    useEffect(() => {
      if (diagnostic != undefined && diagnostic.result) {
        const isAttention = diagnostic.result.globalDiagnostics.some(
          ({ code }) =>
            [
              DIAGNOSTIC_CODES.SEVERE_ACUTE_MALNUTRITION,
              DIAGNOSTIC_CODES.SEVERE_CHRONIC_MALNUTRITION,
              DIAGNOSTIC_CODES.SEVERE_UNDERWEIGHT,
              DIAGNOSTIC_CODES.OBESITY,
            ].includes(code as any)
        );
        const isRisk = diagnostic.result.globalDiagnostics.some(({ code }) =>
          [
            DIAGNOSTIC_CODES.MODERATE_ACUTE_MALNUTRITION,
            DIAGNOSTIC_CODES.MODERATE_CHRONIC_MALNUTRITION,
            DIAGNOSTIC_CODES.MODERATE_UNDERWEIGHT,
          ].includes(code as any)
        );
        setStatus(
          isAttention
            ? PatientItemStatus.ATTENTION
            : isRisk
              ? PatientItemStatus.RISK
              : PatientItemStatus.NORMAL
        );
      }
    }, [diagnostic]);
    return (
      <React.Fragment>
        <FadeInCardY delayNumber={index + 3} opacityDisabled>
          <CardPressEffect
            onPress={() => {
              if (selectedCount >= 1) {
                togglePatientSelection(data.id.toString());
              } else {
                router.push({
                  pathname: '/[patientdetail]',
                  params: {
                    patientdetail: data.id
                  }
                });
              }
            }}
            onLongPress={() => togglePatientSelection(data.id.toString())}
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
          >
            <HStack
              className={`elevation-sm h-v-14 items-center justify-between rounded-xl bg-background-secondary ${isSelected ? 'border-[1px] border-primary-c bg-primary-c dark:bg-primary-c/70' : 'border-0'} px-2 py-2`}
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
                  {onLoading && (
                    <AvatarBadge className="items-center justify-center border-0 bg-background-secondary">
                      {/* {onError && (
                      <Pressable onPress={refresh}>
                        <Icon
                          as={RotateCcw}
                          size={'md'}
                          className="text-typography-primary"
                        />
                      </Pressable>
                    )} */}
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
                      {HumanDateFormatter.formatFollowUpDate(data.createdAt)}
                    </Text>
                  </HStack>
                </VStack>
              </HStack>
              <MotiView
                from={{ translateX: 0 }}
                transition={{
                  type: 'timing',
                  duration: 200,
                }}
                animate={{ translateX: pressed ? 5 : 0 }}
                className={'items-end justify-center'}
              >
                <Icon as={ChevronRight} />
              </MotiView>
            </HStack>
          </CardPressEffect>
        </FadeInCardY>
      </React.Fragment>
    );
  });
