import '../../global.css';

import { loadSelectedTheme, useAuth } from '@base-app/core';
import {
  AppThemeProvider,
  FocusAwareStatusBar,
  useThemeConfig,
} from '@base-app/ui';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { onlineManager, QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import { ThemeProvider } from 'expo-router/react-navigation';
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { PlaylistSheetHost } from '@/components/library/playlist-sheet';
import { useReminderSync } from '@/lib/reminders/use-reminder-sync';
import appTheme from '@/theme/app-theme';

export default function RootLayout() {
  return (
    <Providers>
      <Stack screenOptions={{ headerShown: false }} />
    </Providers>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: Infinity, // Keep data in cache forever
      // staleTime: Infinity, // Optional: if you never want to refetch data automatically
    },
  },
});

const asyncPersist = createAsyncStoragePersister({
  storage: AsyncStorage,
  throttleTime: 3000,
});

function Providers({ children }: { children: React.ReactNode }) {
  const theme = useThemeConfig(appTheme);
  useReminderSync();

  useEffect(() => {
    loadSelectedTheme();
  }, []);

  useEffect(() => {
    return NetInfo.addEventListener((state) => {
      const status =
        state.isConnected != null &&
        state.isConnected &&
        Boolean(state.isInternetReachable);
      console.log('Network status changed:', status ? 'online' : 'offline');
      onlineManager.setOnline(status);
    });
  }, []);

  // v1 is local-only: there is no sign-in, so every launch uses a local user.
  // Firebase config stays in src/lib/firebase for future account sync.
  useEffect(() => {
    useAuth.setState({
      status: 'signIn',
      user: { id: 'local-user', displayName: 'You', email: '' },
    });
  }, []);

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: asyncPersist, maxAge: Infinity }}
      // onSuccess will be called when the initial restore is finished
      // resumePausedMutations will trigger any paused mutations
      // that was initially triggered when the device was offline
      onSuccess={() => queryClient.resumePausedMutations()}
    >
      <GestureHandlerRootView
        style={styles.container}
        className={theme.dark ? `dark` : undefined}
      >
        <KeyboardProvider>
          <AppThemeProvider theme={appTheme}>
            <ThemeProvider value={theme}>
              <BottomSheetModalProvider>
                <SafeAreaProvider>
                  <FocusAwareStatusBar hidden={false} />
                  <SafeAreaView
                    style={[
                      styles.container,
                      { backgroundColor: theme.colors.background },
                    ]}
                  >
                    {children}
                    <PlaylistSheetHost />
                  </SafeAreaView>
                </SafeAreaProvider>
              </BottomSheetModalProvider>
            </ThemeProvider>
          </AppThemeProvider>
        </KeyboardProvider>
      </GestureHandlerRootView>
    </PersistQueryClientProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
