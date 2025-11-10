import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { GrowthReferenceChartDto } from '@/core/evaluation';
import { Sex } from '@/core/shared';
import { CHART_UI_DATA } from '@/src/constants/ui';
import { Mars, Venus, VenusAndMars } from 'lucide-react-native';
import React, { memo, useState } from 'react';
import { ChartModal } from './ChartModal';
import { Pressable } from '@/components/ui/pressable';
import { FadeInCardY } from '@/components/custom/motion';
interface ChartListItemProps {
  data: GrowthReferenceChartDto;
  index?: number;
}
export const ChartListItem: React.NamedExoticComponent<ChartListItemProps> =
  memo(({ data, index = 0 }) => {
    const uiData = CHART_UI_DATA[data.code as keyof typeof CHART_UI_DATA];
    const [viewDetail, setViewDetail] = useState<boolean>(false);

    return (
      <React.Fragment>
        <FadeInCardY delayNumber={index + 3}>
          <Pressable onPress={() => setViewDetail(true)}>
            <VStack
              className={`overflow-hidden rounded-xl border-[0.5px] bg-background-primary ${data.sex === 'M' ? 'border-blue-500/20 dark:bg-blue-500/10' : data.sex === 'F' ? 'border-pink-500/20 dark:bg-pink-500/10' : 'border-gray-500/20'} dark:border-0 dark:bg-background-secondary`}
            >
              <HStack
                className={`items-center justify-between gap-2 px-3 py-1 pt-3 ${data.sex === 'M' ? 'bg-blue-500/10' : data.sex === 'F' ? 'bg-pink-500/10' : 'bg-gray-100'} dark:bg-transparent`}
              >
                <ChartListItemSexBadge sex={data.sex as Sex} />
                <HStack className="items-center gap-1">
                  <Text className="font-body text-xs font-normal text-typography-primary_light">
                    {uiData.by === 'age'
                      ? 'Âge :'
                      : uiData.by === 'height'
                        ? 'Taille debout :'
                        : 'Taille couchée :'}
                  </Text>
                  <Text className="font-body text-xs font-normal text-typography-primary_light">
                    {uiData.label}
                  </Text>
                </HStack>
              </HStack>
              <HStack className="px-3 py-2">
                <Text className="font-body text-xs font-medium text-typography-primary">
                  {data.name}
                </Text>
              </HStack>

              <HStack className="justify-between px-3 pb-3">
                <Text className="font-body text-2xs font-normal text-primary-border/50">
                  {`Standard ${data.standard}`.toUpperCase()}
                </Text>
              </HStack>
            </VStack>
          </Pressable>
        </FadeInCardY>
        {viewDetail && (
          <ChartModal
            data={data}
            isVisible={viewDetail}
            onClose={() => setViewDetail(false)}
          />
        )}
      </React.Fragment>
    );
  });

export const ChartListItemSexBadge = memo<{ sex: Sex }>(({ sex }) => {
  const icon =
    sex === Sex.FEMALE ? Venus : sex === Sex.MALE ? Mars : VenusAndMars;
  const label =
    sex === Sex.MALE ? 'Garçons' : sex === Sex.FEMALE ? 'Filles' : 'Patients';
  const containerClassName =
    sex === Sex.MALE
      ? 'bg-blue-100'
      : sex === Sex.FEMALE
        ? 'bg-pink-100'
        : 'bg-gray-100';
  const iconClassName =
    sex === Sex.MALE
      ? 'text-blue-500'
      : sex === Sex.FEMALE
        ? 'text-pink-500'
        : 'text-gray-500';
  const textClassName =
    sex === Sex.MALE
      ? 'text-blue-500'
      : sex === Sex.FEMALE
        ? 'text-pink-500'
        : 'text-gray-500';
  return (
    <React.Fragment>
      <HStack
        className={`items-center justify-center gap-1 rounded-md px-2 py-1 ${containerClassName} dark:bg-transparent`}
      >
        <Icon as={icon} className={`h-2 w-2 ${iconClassName}`} />
        <Text className={`font-body text-2xs ${textClassName}`}>{label}</Text>
      </HStack>
    </React.Fragment>
  );
});
