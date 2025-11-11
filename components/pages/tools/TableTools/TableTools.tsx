import { VStack } from '@/components/ui/vstack';
import React from 'react';
import { TableList } from './TableList';
import { TableListProvider } from './TableListContext';
import { TableToolHeader } from './TableToolHeader';
import { TableToolTopSession } from './TableToolTopSession';

export const TableTools = () => {
  return (
    <React.Fragment>
      <TableListProvider>
        <VStack className="flex-1  bg-background-primary">
          <TableToolHeader />
          <TableToolTopSession />
          <TableList />
        </VStack>
      </TableListProvider>
    </React.Fragment>
  );
};
