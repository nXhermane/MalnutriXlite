import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import {
  GlobalDiagnosticDto,
  NutritionalAssessmentResultDto,
} from '@/core/evaluation';
import React, { memo } from 'react';
import { HStack } from '@/components/ui/hstack';
import { useGetDiagnosticRule } from '@/src/hooks/app/next';
import { Loading } from '@/components/custom';
import { getDiagnosticClasses, getDiagnosticColor } from '@/src/constants/ui';
import { Center } from '@/components/ui/center';
import { Icon } from '@/components/ui/icon';

export interface GlobalDiagnosticSessionProps {
  data: NutritionalAssessmentResultDto['globalDiagnostics'];
}

export const GlobalDiagnosticSession: React.NamedExoticComponent<GlobalDiagnosticSessionProps> =
  memo(({ data }) => {
    return (
      <React.Fragment>
        <VStack>
          <HStack className="px-4 py-2">
            <Text>Diagnostics globaux</Text>
          </HStack>
          <VStack className="gap-2 px-4">
            {data.map(item => (
              <GlobalDiagnosticSessionItem data={item} key={item.code} />
            ))}
          </VStack>
        </VStack>
      </React.Fragment>
    );
  });

interface GlobalDiagnosticSessionItemProps {
  data: GlobalDiagnosticDto;
}
const GlobalDiagnosticSessionItem: React.NamedExoticComponent<GlobalDiagnosticSessionItemProps> =
  memo(({ data: { code } }) => {
    const { data, error, onError, onLoading, refresh } =
      useGetDiagnosticRule(code);
    const loadingState = onError ? 'error' : onLoading ? 'loading' : 'empty';
    const { background, border } = getDiagnosticColor(code);
    const { container, icon, text } = getDiagnosticClasses(code);
    return (
      <React.Fragment>
        <VStack
          className={`w-full rounded-lg bg-background-secondary px-3 py-2 ${background} ${border} ${container}`}
        >
          <Loading state={loadingState} onReload={refresh} />
          {data && (
            <HStack className={`items-center gap-3`}>
              <Center className="rounded-full p-3">
                <Icon as={icon} className={`${text} `} />
              </Center>
              <Text className={`${text} font-h4 font-medium `}>{data.name}</Text>
            </HStack>
          )}
        </VStack>
      </React.Fragment>
    );
  });
