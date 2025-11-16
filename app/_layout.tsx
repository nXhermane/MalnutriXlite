import 'react-native-reanimated';
import 'react-native-get-random-values';
import '@/global.css';
import { Stack } from 'expo-router';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import {
  AppStateProvider,
  DatabaseProvider,
  InitializationProvider,
  PediatricAppProvider,
  ToastProvider,
  UIProvider,
} from '@/src/context';
import { EventProvider } from 'domain-eventrix/react';
import { useAppInitialization } from '@/src/hooks/useAppInitialization';
import { Box } from '@/components/ui/box';
import * as SplashScreen from 'expo-splash-screen';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

export default function RootLayout() {
  const { onLayoutRootView, appIsReady } = useAppInitialization();

  // Prevent splash screen from auto-hiding
  SplashScreen.preventAutoHideAsync();

  if (!appIsReady) {
    return null;
  }

  return (
    <KeyboardProvider>
      <UIProvider>
        <Box style={{ flex: 1 }} onLayout={onLayoutRootView}>
          <ToastProvider>
            <AppStateProvider>
              <EventProvider>
                <DatabaseProvider>
                  <PediatricAppProvider>
                    <InitializationProvider>
                      <BottomSheetModalProvider>
                        <RootStack />
                      </BottomSheetModalProvider>
                    </InitializationProvider>
                  </PediatricAppProvider>
                </DatabaseProvider>
              </EventProvider>
            </AppStateProvider>
          </ToastProvider>
        </Box>
      </UIProvider>
    </KeyboardProvider>
  );
}

function RootStack() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_left',
        gestureEnabled: true,
        gestureDirection: 'horizontal',
      }}
    >
    </Stack>
  );
}
