import { VStack } from '@/components/ui/vstack';
import { NextNutritionalAssessmentResultDto, NutritionalAssessmentResultDto } from '@/core/evaluation';
import React, { memo } from 'react';
import { GlobalDiagnosticSession } from './NutritionalAssementResult';
import { GrowthIndicatorValueSession } from './NutritionalAssementResult/GrowthIndicatorValueSession';

export interface NutritionalAssessmentResultProps {
  data: NextNutritionalAssessmentResultDto;
}

export const NutritionalAssessmentResult: React.NamedExoticComponent<NutritionalAssessmentResultProps> =
  memo(({ data }) => {
    return (
      <React.Fragment>
        <VStack>
          <GlobalDiagnosticSession data={data.globalDiagnostics} />
          <GrowthIndicatorValueSession data={data.growthIndicatorValues} />
        </VStack>
      </React.Fragment>
    );
  });
