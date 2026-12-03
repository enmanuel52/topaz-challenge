import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';

import { useSessionStore } from '@/features/auth';
import { Group, TabScreen, Text } from '@/shared/ui';

import { ProfileCard } from './ProfileCard';
import { SignOutButton } from './SignOutButton';
import { ThemeSetting } from './ThemeSetting';

export function SettingsScreen() {
  const { t } = useTranslation('settings');
  const user = useSessionStore((state) => state.user);

  return (
    <TabScreen testID="settings" contentClassName="px-4 ios:gap-5 android:gap-3">
      <View className="android:min-h-[64px] android:justify-center">
        <Text
          variant={Platform.OS === 'ios' ? 'largeTitle' : 'title'}
          accessibilityRole="header"
          className="ios:mx-1"
        >
          {t('title')}
        </Text>
      </View>
      {user ? <ProfileCard user={user} /> : null}
      {Platform.OS === 'ios' ? (
        <ThemeSetting />
      ) : (
        <Group title={t('preferences')}>
          <ThemeSetting />
        </Group>
      )}
      <SignOutButton />
    </TabScreen>
  );
}
