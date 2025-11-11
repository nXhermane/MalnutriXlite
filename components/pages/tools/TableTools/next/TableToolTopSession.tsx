import React, { memo } from 'react';
import {
  TableIndicatorFilter,
  useTableListActions,
  useTableListState,
} from './TableListContext';
import { VStack } from '@/components/ui/vstack';
import { SearchBar } from '@/components/pages/shared';

export const TableToolTopSession = memo(() => {
  const { showSearchBar, searchText } = useTableListState();
  const { setSearchText } = useTableListActions();
  return (
    <VStack
      className={
        'gap-3 border-t-[1px] border-primary-border/5 bg-background-secondary '
      }
    >
      {showSearchBar && (
        <VStack className="px-4 py-4">
          <SearchBar
            fieldProps={{
              placeholder: 'Rechercher une table...',
              onChangeText: (text: string) => setSearchText(text),
              value: searchText,
            }}
          />
        </VStack>
      )}
    </VStack>
  );
});
