import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import React, { memo } from 'react';
import { HStack } from '@/components/ui/hstack';

export const PatientSelectionAction: React.NamedExoticComponent = memo(() => {
  return (
    <React.Fragment>
      <VStack className="absolute bottom-0 h-v-40 w-full bg-red-500">
        <HStack className="flex-1">
          <Text className="px-3 py-22">Hello</Text>
        </HStack>
      </VStack>
    </React.Fragment>
  );
});
