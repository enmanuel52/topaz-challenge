import '../global.css';
import '@/shared/i18n';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { createApi } from '@/api';
import { ApiProvider } from '@/shared/api';
import { useApplyTheme, useColorScheme } from '@/shared/theme';

const api = createApi();

export default function RootLayout() {
  useApplyTheme();
  const colorScheme = useColorScheme();

  return (
    <ApiProvider api={api}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }} />
    </ApiProvider>
  );
}
