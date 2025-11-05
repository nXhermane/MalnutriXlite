import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { NextNutritionalAssessmentResultDto } from '@/core/evaluation';
import React, { memo } from 'react';
import { HStack } from '@/components/ui/hstack';
import { useGetDiagnosticRule } from '@/src/hooks/app/next';
import { Loading } from '@/components/custom';
import { getDiagnosticClasses, getDiagnosticColor } from '@/src/constants/ui';
import { Center } from '@/components/ui/center';
import { Icon } from '@/components/ui/icon';
import { DiagnosticResultDto } from '@/core/evaluation/application/dtos/diagnostic_rule';

export interface GlobalDiagnosticSessionProps {
  data: NextNutritionalAssessmentResultDto['globalDiagnostics'];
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
  data: DiagnosticResultDto;
}
const GlobalDiagnosticSessionItem: React.NamedExoticComponent<GlobalDiagnosticSessionItemProps> =
  memo(({ data: { code, name ,usedCriterionDesc} }) => {
    const { background, border } = getDiagnosticColor(code);
    const { container, icon, text } = getDiagnosticClasses(code);
    return (
      <React.Fragment>
        <VStack
          className={`w-full rounded-lg bg-background-secondary px-3 py-2 ${background} ${border} ${container}`}
        >
          <HStack className={`items-center gap-3`}>
            <Center className="rounded-full p-3">
              <Icon as={icon} className={`${text} `} />
            </Center>
            <Text className={`${text} font-h4 font-medium`}>{name}</Text>
          </HStack>
          <HStack>
            <Text>
              {usedCriterionDesc}
            </Text>
          </HStack>
        </VStack>
      </React.Fragment>
    );
  });
