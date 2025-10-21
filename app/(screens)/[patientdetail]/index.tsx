import { Center } from '@/components/ui/center';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import React from 'react';

export default function Index() {

  return (
    <React.Fragment>
      <VStack className="h-full w-full flex-1 bg-red-500">
        <Center className="flex-1">
          <Text>Écran rouge de détails patient</Text>
        </Center>
      </VStack>
    </React.Fragment>
  );
}
