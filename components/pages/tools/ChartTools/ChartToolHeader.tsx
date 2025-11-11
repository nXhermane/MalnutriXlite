import { StackScreenHeader } from '@/components/pages/shared';
import { Box } from '@/components/ui/box';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Search, SearchX } from 'lucide-react-native';
import React, { memo } from 'react';
import { useChartListActions, useChartListState } from './next/ChartListContext';

export const ChartToolHeader = memo(() => {
  const { toggleSearchBar } = useChartListActions();
  const { showSearchBar } = useChartListState();

  return (
    <React.Fragment>
      <StackScreenHeader
        name="Courbes"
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
