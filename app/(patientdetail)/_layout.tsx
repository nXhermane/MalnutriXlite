import { Center } from '@/components/ui/center';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';

export default function Layout() {
  const { nextPatientId } = useLocalSearchParams<{ nextPatientId: string }>();

  <React.Fragment>
    <VStack className="h-full w-full flex-1 bg-red-500">
      <Center className="flex-1">
        <Text>Hello</Text>
      </Center>
    </VStack>
  </React.Fragment>;
}
