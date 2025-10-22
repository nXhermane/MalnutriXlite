import { FadeInCardY } from '@/components/custom/motion';
import { InitAppBottomSheet } from '@/components/pages/home';
import {
  QuickActionSession,
  HomeHeader,
  LastPatientActivitySession,
  QuickToolsSession,
} from '@/components/pages/next_home';
import { VStack } from '@/components/ui/vstack';
import { useFirebaseAuth, useInitialization } from '@/src/context';
import { ScrollView } from 'moti';
import React, { useEffect, useState } from 'react';

export default function Home() {
  const [showInitializationSheet, setShowInitializationSheet] =
    useState<boolean>(false);
  const { user } = useFirebaseAuth();
  const { isInitialized } = useInitialization();
  useEffect(() => {
    if (user) {
      if (!isInitialized) {
        setTimeout(() => {
          setShowInitializationSheet(true);
        }, 300);
      }
    }
  }, [isInitialized, user]);

  return (
    <React.Fragment>
      <VStack className="h-full flex-1 bg-background-primary">
        <ScrollView
          showsVerticalScrollIndicator={false}
          className="flex-1"
          contentContainerClassName="pb-v-4"
        >
          <HomeHeader />

          <QuickActionSession />

          <LastPatientActivitySession />

          <QuickToolsSession />
        </ScrollView>
        <InitAppBottomSheet
          showInitializationSheet={showInitializationSheet}
          onClose={() => setShowInitializationSheet(false)}
        />
      </VStack>
    </React.Fragment>
  );
}
