import { VStack } from '@/components/ui/vstack';
import { NextNutritionalAssessmentResultDto, NutritionalAssessmentResultDto } from '@/core/evaluation';
import React, { memo } from 'react';
import { GlobalDiagnosticSession } from './NutritionalAssementResult';

export interface NutritionalAssessmentResultProps {
  data: NextNutritionalAssessmentResultDto;
}

export const NutritionalAssessmentResult: React.NamedExoticComponent<NutritionalAssessmentResultProps> =
  memo(({ data }) => {
    return (
      <React.Fragment>
        <VStack>
          <GlobalDiagnosticSession data={data.globalDiagnostics} />
        </VStack>
      </React.Fragment>
    );
  });
