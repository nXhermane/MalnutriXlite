import { StackScreenHeader } from '@/components/pages/shared';
import { Box } from '@/components/ui/box';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Search, SearchX } from 'lucide-react-native';
import React, { memo } from 'react';
import { GestureResponderEvent } from 'react-native';
import { useTableListActions, useTableListState } from './TableListContext';

export const TableToolHeader = memo(() => {
  const { showSearchBar } = useTableListState();
  const { toggleSearchBar } = useTableListActions();

  return (
    <React.Fragment>
      <StackScreenHeader
        name="Tables"
        right={
          <Box>
            <Pressable onPress={toggleSearchBar}>
              <Icon
                as={showSearchBar ? SearchX : Search}
                size="md"
                className="text-typography-primary"
              />
            </Pressable>
          </Box>
        }
      />
    </React.Fragment>
  );
});
