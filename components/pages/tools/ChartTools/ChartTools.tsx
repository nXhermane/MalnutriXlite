import { VStack } from '@/components/ui/vstack';
import React, { useState } from 'react';
import { ChartToolsTopSession } from './ChartToolsTopSession';
import { GrowthFollowUpProvider } from './FollowUpContext';
import { ChartList } from './ChartList';
import { ChartListProvider } from./ChartToolHeaderext';
import { ChartToolHeader } from './next/ChartToolHeader';

export function ChartTools() {
  const [searchOptions, setSearchOptions] = useState<{
    searchText: string;
    filterTag: string;
  }>({
    searchText: '',
    filterTag: 'all',
  });
  return (
    <React.Fragment>
      <ChartListProvider>
        <GrowthFollowUpProvider>
          <ChartToolHeader />
          <ChartToolsTopSession />
          <VStack className="flex-1 gap-v-4 bg-background-primary">
            {/* <ChartListSession searchOptions={searchOptions} /> */}
            <ChartList />
          </VStack>
        </GrowthFollowUpProvider>
      </ChartListProvider>
    </React.Fragment>
  );
}
