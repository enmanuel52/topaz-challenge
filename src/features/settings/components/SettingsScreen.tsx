import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';

import { useSessionStore } from '@/features/auth';
import { Group, TabScreen, Text } from '@/shared/ui';

import { CurrencySetting } from './CurrencySetting';
import { LanguageSetting } from './LanguageSetting';
import { ProfileCard } from './ProfileCard';
import { SecuritySettings } from './SecuritySettings';
import { SignOutButton } from './SignOutButton';
import { ThemeSetting } from './ThemeSetting';

export function SettingsScreen() {
  const { t } = useTranslation('settings');
  const user = useSessionStore((state) => state.user);

  const preferences = (
    <>
      <ThemeSetting />
      <LanguageSetting />
      <CurrencySetting />
    </>
  );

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
      <SecuritySettings />
      {Platform.OS === 'ios' ? preferences : <Group title={t('preferences')}>{preferences}</Group>}
      <SignOutButton />
    </TabScreen>
  );
}
