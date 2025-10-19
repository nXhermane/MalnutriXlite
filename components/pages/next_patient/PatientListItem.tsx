import { CardPressEffect } from '@/components/custom/motion';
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
import React, { memo, useState } from 'react';
import {
  usePatientsPageActions,
  usePatientsPageSelectors,
  usePatientsPageState,
} from './PatientsPageContext';

export interface PatientListItemProps {
  data: PatientDto;
}

export const PatientListItem: React.NamedExoticComponent<PatientListItemProps> =
  memo<PatientListItemProps>(({ data }) => {
    const [pressed, setPressed] = useState<boolean>(false);
    const { togglePatientSelection } = usePatientsPageActions();
    const { selectedCount } = usePatientsPageSelectors();
    const { selectedPatientIds } = usePatientsPageState();
    const isSelected = selectedPatientIds.includes(data.id.toString());

    return (
      <React.Fragment>
        <CardPressEffect
          onPress={() => {
            if (selectedCount >= 1) {
              togglePatientSelection(data.id.toString());
            }
          }}
          onLongPress={() => togglePatientSelection(data.id.toString())}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
        >
          <HStack
            className={`elevation-sm h-v-14 items-center justify-between rounded-lg bg-background-secondary ${isSelected ? 'border-[1px] border-primary-c bg-primary-c dark:bg-primary-c/70' : 'border-0'} px-2 py-2`}
          >
            <HStack className="items-center gap-2">
              <Avatar className="h-10 w-10 rounded-full bg-primary-c_light">
                <AvatarFallbackText className="font-h3 text-base font-semibold text-white">
                  {data.name}
                </AvatarFallbackText>
                <AvatarBadge className="border-0" />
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
      </React.Fragment>
    );
  });
