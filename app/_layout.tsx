import 'react-native-reanimated';
import 'react-native-get-random-values';
import '@/global.css';
import { firebase } from '@react-native-firebase/firestore';
firebase.firestore().settings({
  ignoreUndefinedProperties: true,
});
import { Stack } from 'expo-router';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import {
  AppStateProvider,
  DatabaseProvider,
  FirebaseAuthProvider,
  InitializationProvider,
  PediatricAppProvider,
  ToastProvider,
  UIProvider,
} from '@/src/context';
import { NotificationProvider } from '@/src/context/NotificationContext';
import { NotificationServiceProvider } from '@/src/context/NotificationServiceContext';
import { EventProvider } from 'domain-eventrix/react';
import { useAppInitialization } from '@/src/hooks/useAppInitialization';
import { Box } from '@/components/ui/box';
import * as SplashScreen from 'expo-splash-screen';
import { SyncProvider } from '@/src/context/SyncContext';
import { useUiBusListener } from '@/src/hooks/useUiBusListener';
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
                  {/* <GoogleAuthProvider> */}
                  <NotificationProvider>
                    <NotificationServiceProvider>
                      <PediatricAppProvider>
                        <FirebaseAuthProvider>
                          <InitializationProvider>
                            <SyncProvider>
                              <BottomSheetModalProvider>
                                <RootStack />
                              </BottomSheetModalProvider>
                            </SyncProvider>
                          </InitializationProvider>
                        </FirebaseAuthProvider>
                      </PediatricAppProvider>
                    </NotificationServiceProvider>
                  </NotificationProvider>
                  {/* </GoogleAuthProvider> */}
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
  // Active le listener pour les événements uiBus
  useUiBusListener();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        gestureEnabled: true,
        gestureDirection: 'horizontal',
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Accueil',
        }}
      />

      {/* Le dossier (screens) gère ses propres routes via son _layout.tsx */}
      <Stack.Screen name="(screens)" />
      <Stack.Screen name="[patient_detail]" />
    </Stack>
  );
}
