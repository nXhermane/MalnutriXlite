import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { NextNutritionalAssessmentResultDto } from '@/core/evaluation';
import React, { memo, useEffect, useState } from 'react';
import { HStack } from '@/components/ui/hstack';
import { getDiagnosticClasses } from '@/src/constants/ui';
import { Icon } from '@/components/ui/icon';
import { DiagnosticResultDto } from '@/core/evaluation/application/dtos/diagnostic_rule';
import { Pressable } from '@/components/ui/pressable';
import { ChevronDown, ChevronUp } from 'lucide-react-native';

export interface GlobalDiagnosticSessionProps {
  data: NextNutritionalAssessmentResultDto['globalDiagnostics'];
}

export const GlobalDiagnosticSession: React.NamedExoticComponent<GlobalDiagnosticSessionProps> =
  memo(({ data }) => {
    const [showAllGlobalDiagnostic, setShowAllGlobalDiagn] = useState(false)
    const [filteredData, setFilteredData] = useState(data);
    useEffect(() => {
      const filteredByPriority = data.sort((a, b) => a.priority - b.priority);
      setFilteredData(showAllGlobalDiagnostic ? filteredByPriority : filteredByPriority.slice(0, 1));
    }, [showAllGlobalDiagnostic])
    return (
      <React.Fragment>
        <VStack className=''>
          <HStack className="px-4 py-2 justify-between items-end">
            <Text className='font-medium font-h4 text-sm text-typography-primary_light'>{"Diagnostic nutritionnel"}</Text>
            <Pressable onPress={() => setShowAllGlobalDiagn(!showAllGlobalDiagnostic)}>
              <Text className='font-medium text-2xs text-primary-c_light'>
                {!showAllGlobalDiagnostic ? "View all" : "See priority"}
              </Text>
            </Pressable>
          </HStack>
          {data.length > 0 ? (<VStack className="gap-2 px-4 py-2">
            {filteredData.map(item => (
              <GlobalDiagnosticSessionItem data={item} key={item.code} />
            ))}
          </VStack>) : (
            <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
              <Text className="text-center font-body text-xs text-typography-primary_light">
                Aucun diagnostic global detecté.
              </Text>
            </VStack>
          )}
        </VStack>
      </React.Fragment>
    );
  });

interface GlobalDiagnosticSessionItemProps {
  data: DiagnosticResultDto;
  isPriority?: boolean;
}
const GlobalDiagnosticSessionItem: React.NamedExoticComponent<GlobalDiagnosticSessionItemProps> =
  memo(({ data: { code, name, usedCriterionDesc, priority }, isPriority = false }) => {
    const { container, icon, text } = getDiagnosticClasses(code);
    const [showDesc, setShowDesc] = useState(false);
    return (
      <React.Fragment>
        <VStack
          className={`w-full rounded-lg bg-background-secondary px-3 py-2  ${container} border-[0.5px]`}
        >
          <HStack className='items-center gap-2 justify-between'>
            <Text className={`${text} font-h4 font-medium`}>{name}</Text>
            <Pressable onPress={() => setShowDesc(!showDesc)}>
              <Icon
                as={showDesc ? ChevronUp : ChevronDown}
                size="md"
              />
            </Pressable>
          </HStack>
          {showDesc && <VStack className='bg-transparent rounded-sm  '>
            <HStack>
              <Text className='font-normal font-body text-2xs uppercase underline text-black dark:text-white'>
                Règle
              </Text>
            </HStack>
            <Text className='font-normal font-body text-xs'>
              {usedCriterionDesc}
            </Text>
          </VStack>}
        </VStack>
      </React.Fragment>
    );
  });
