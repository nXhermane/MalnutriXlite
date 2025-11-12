import { VStack } from '@/components/ui/vstack';
import React from 'react';
import { ChartToolsTopSession } from './ChartToolsTopSession';
import { GrowthFollowUpProvider } from './FollowUpContext';
import { ChartList } from './ChartList';
import { ChartListProvider } from './ChartListContext';
import { ChartToolHeader } from './ChartToolHeader';

export function ChartTools() {
  return (
    <React.Fragment>
      <ChartListProvider>
        <GrowthFollowUpProvider>
          <ChartToolHeader />
          <ChartToolsTopSession />
          <VStack className="flex-1 gap-v-4 bg-background-primary">
            <ChartList />
          </VStack>
        </GrowthFollowUpProvider>
      </ChartListProvider>
    </React.Fragment>
  );
}
