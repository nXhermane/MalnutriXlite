import { VStack } from '@/components/ui/vstack';
import React, { useState } from 'react';
import { ChartList } from './ChartList';
import { ChartListProvider } from './ChartListContext';
import { ChartToolHeader } from './ChartToolHeader';
import { ChartToolsTopSession } from './ChartToolsTopSession';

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
        <ChartToolHeader />
        <ChartToolsTopSession />
        <VStack className="flex-1 gap-v-4 bg-background-primary">
          {/* <ChartListSession searchOptions={searchOptions} /> */}
          <ChartList />
        </VStack>
      </ChartListProvider>
    </React.Fragment>
  );
}
