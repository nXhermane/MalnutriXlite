import { Text } from '@/components/ui/text';
import React, { useEffect, useState } from 'react';
import { Center } from '@/components/ui/center';
import { useRouter } from 'expo-router';
import { VStack } from '@/components/ui/vstack';
import { AppLogo } from '@/components/custom';
import { useInitialization } from '@/src/context';
import { InitAppBottomSheet } from '@/components/pages/InitAppBottomSheet';
export default function Index() {
  const [showInitializationSheet, setShowInitializationSheet] =
    useState<boolean>(false);
  const { isInitialized } = useInitialization();
  const router = useRouter();

  useEffect(() => {
    if (isInitialized) {
      setTimeout(() => {
        router.replace('./tools');
      }, 2000);
    } else {
      setTimeout(() => {
        setShowInitializationSheet(true);
      }, 2000);
    }

  }, [router, isInitialized]);
  return (
    <React.Fragment>
      <Center className={'bg-background-primary'} style={{ flex: 1 }}>
        <AppLogo className={'aspect-[320/320] h-v-32'} />
        <VStack className={'absolute bottom-8 items-center gap-4'}>
          <Text className="font-h3 text-xl  font-semibold dark:text-white text-black">
            MalnutriX<Text className='text-2xs font-light text-black dark:text-white'>lite</Text>
          </Text>
         
        </VStack>
      </Center>
      {showInitializationSheet && <InitAppBottomSheet showInitializationSheet={showInitializationSheet} onClose={() => {}} />}
    </React.Fragment>
  );
}
