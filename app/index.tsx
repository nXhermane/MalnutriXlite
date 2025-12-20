import { Text } from '@/components/ui/text';
import React, { useEffect } from 'react';
import { Center } from '@/components/ui/center';
import { Spinner } from '@/components/ui/spinner';
import { useRouter } from 'expo-router';
import { VStack } from '@/components/ui/vstack';
import { AppLogo } from '@/components/custom';
import { useInitialization } from '@/src/context';

export default function Index() {
  const { isInitialized, isLoading } = useInitialization();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (isInitialized) {
        router.replace('/tools');
      } else {
        router.replace('/init');
      }
    }
  }, [isInitialized, isLoading, router]);

  return (
    <Center className={'bg-background-primary'} style={{ flex: 1 }}>
      <AppLogo className={'aspect-[320/320] h-v-32'} />
      <VStack className={'absolute bottom-8 items-center gap-4'}>
        <Text className="font-h3 text-xl font-semibold text-black dark:text-white">
          MalnutriX
          <Text className="font-light text-2xs text-black dark:text-white">
            lite
          </Text>
        </Text>
        {isLoading && <Spinner size="large" />}
      </VStack>
    </Center>
  );
}
