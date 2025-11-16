import { Text } from '@/components/ui/text';
import React, { useEffect, useState } from 'react';
import { Center } from '@/components/ui/center';
import { useRouter } from 'expo-router';
import { VStack } from '@/components/ui/vstack';
import { Heading } from '@/components/ui/heading';
import { AppConstants } from '@/src/constants';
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
          <Heading className="font-heading text-h2 color-typography-primary">
            {AppConstants.app_name}
          </Heading>
          <Text
            className={
              'font-light_italic text-subtitle3 color-typography-primary_light'
            }
          >
            {AppConstants.app_version}
          </Text>
        </VStack>
      </Center>
      {showInitializationSheet && <InitAppBottomSheet showInitializationSheet={showInitializationSheet} onClose={() => setShowInitializationSheet(false)} />}
    </React.Fragment>
  );
}
