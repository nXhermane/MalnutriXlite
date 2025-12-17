import { Text } from '@/components/ui/text';
import React, { useEffect } from 'react';
import { Center } from '@/components/ui/center';
import { useRouter } from 'expo-router';
import { VStack } from '@/components/ui/vstack';
import { AppLogo } from '@/components/custom';
import { useInitialization } from '@/src/context';
import { Spinner } from '@/components/ui/spinner';

export default function Index() {
  const { isInitialized, isLoading } = useInitialization();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      setTimeout(() => {
        if (isInitialized) {
          router.replace('/tools');
        } else {
          router.replace('/init');
        }
      }, 2000);
    }
  }, [isInitialized, isLoading, router]);

  return (
    <Center className={'bg-background-primary'} style={{ flex: 1 }}>
      <AppLogo className={'aspect-[320/320] h-v-32'} />
      <VStack className={'absolute bottom-8 items-center gap-4'}>
        {isLoading && (
          <>
            <Spinner size="large" />
            <Text>Loading...</Text>
          </>
        )}
        <Text className="font-h3 text-xl  font-semibold dark:text-white text-black">
          MalnutriX<Text className='text-2xs font-light text-black dark:text-white'>lite</Text>
        </Text>
      </VStack>
    </Center>
  );
}
