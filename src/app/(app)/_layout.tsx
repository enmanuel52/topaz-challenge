import { Stack } from 'expo-router';

import { useColor } from '@/shared/theme';

export default function AppLayout() {
  const backgroundColor = useColor('bg');
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="transfer" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
