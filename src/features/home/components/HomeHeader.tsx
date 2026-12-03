import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, View } from 'react-native';

import { firstName, type User } from '@/features/auth';
import { Avatar, Text } from '@/shared/ui';

import { greetingAt } from '../model/greeting';

/** A large title on iOS and a top app bar on Android. */
export function HomeHeader({ user }: { user: User }) {
  const { t } = useTranslation('home');
  const name = firstName(user);

  const profile = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('profile')}
      onPress={() => router.navigate('/settings')}
      hitSlop={4}
      className="active:opacity-60"
    >
      {Platform.OS === 'ios' ? (
        <Avatar name={user.name} size={44} tone="strong" />
      ) : (
        <Avatar name={user.name} size={40} tone="brand" />
      )}
    </Pressable>
  );

  if (Platform.OS === 'android') {
    return (
      <View className="min-h-[64px] flex-row items-center gap-3">
        {profile}
        <Text variant="title" accessibilityRole="header" className="flex-1">
          {t('greeting.short', { name })}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="flex-1 gap-0.5">
        <Text variant="row" color="secondary">
          {t(`greeting.${greetingAt(new Date())}`)}
        </Text>
        <Text variant="largeTitle" accessibilityRole="header">
          {name}
        </Text>
      </View>
      {profile}
    </View>
  );
}
