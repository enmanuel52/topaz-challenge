import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';

import { useBiometricOffer } from '@/features/auth';
import { useColor, useColorScheme } from '@/shared/theme';

export default function AppLayout() {
  useBiometricOffer();
  const { t } = useTranslation('movements');
  const colorScheme = useColorScheme();
  const backgroundColor = useColor('bg');
  const accent = useColor('accent');
  const text = useColor('text');

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="transfer/index" options={{ presentation: 'modal' }} />
      <Stack.Screen
        name="filters"
        options={
          Platform.OS === 'ios'
            ? { presentation: 'modal' }
            : { presentation: 'formSheet', sheetAllowedDetents: [0.85], sheetCornerRadius: 28 }
        }
      />
      <Stack.Screen
        name="transfer/[id]"
        options={{
          headerShown: true,
          title: t('detail.title'),
          headerTintColor: accent,
          headerTitleStyle: { color: text },
          headerStyle: { backgroundColor },
          headerUserInterfaceStyle: colorScheme,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
        }}
      />
    </Stack>
  );
}
