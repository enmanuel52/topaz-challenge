import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useColor } from '@/shared/theme';

export default function AppLayout() {
  const { t } = useTranslation('movements');
  const backgroundColor = useColor('bg');
  const accent = useColor('accent');
  const text = useColor('text');

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="transfer/index" options={{ presentation: 'modal' }} />
      <Stack.Screen
        name="transfer/[id]"
        options={{
          headerShown: true,
          title: t('detail.title'),
          headerTintColor: accent,
          headerTitleStyle: { color: text },
          headerStyle: { backgroundColor },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
        }}
      />
    </Stack>
  );
}
