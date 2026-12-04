import '../global.css';
import '@/shared/i18n';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { createApi } from '@/api';
import { restoreSession, useSessionStore } from '@/entities/session';
import { LockOverlay, useAutoLock, useFocusRefetch, useSessionSync } from '@/features/auth';
import { useFilterReset } from '@/features/movements';
import { ApiProvider } from '@/shared/api';
import { useApplyTheme, useColor, useColorScheme } from '@/shared/theme';

const api = createApi();
restoreSession();

export default function RootLayout() {
  useApplyTheme();
  const colorScheme = useColorScheme();

  return (
    <ApiProvider api={api}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <RootNavigator />
      <LockOverlay />
    </ApiProvider>
  );
}

/** Routes the user may not see are not mounted, so no link can open them. */
function RootNavigator() {
  useSessionSync();
  useFilterReset();
  useAutoLock();
  useFocusRefetch();
  const isSignedIn = useSessionStore((state) => state.user !== null);
  const canUnlock = useSessionStore((state) => state.hasStoredSession && !state.prefersPassword);
  const backgroundColor = useColor('bg');

  return (
    <Stack
      screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor } }}
    >
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn && canUnlock}>
        <Stack.Screen name="(auth)/unlock" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn && !canUnlock}>
        <Stack.Screen name="(auth)/login" />
      </Stack.Protected>
    </Stack>
  );
}
