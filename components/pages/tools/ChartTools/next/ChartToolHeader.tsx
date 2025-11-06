import { StackScreenHeader } from '@/components/pages/shared';
import { Box } from '@/components/ui/box';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import React from 'react';
import { memo } from 'react';
import { useChartListActions, useChartListState } from './ChartListContext';
import { Search, SearchX } from 'lucide-react-native';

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
