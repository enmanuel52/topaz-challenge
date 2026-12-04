import { useTranslation } from 'react-i18next';
import { Platform, Pressable } from 'react-native';

import { useSignOut } from '@/entities/session';
import { Icon, Text } from '@/shared/ui';

export function SignOutButton() {
  const { t } = useTranslation('auth');
  const signOut = useSignOut();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={signOut}
      className="flex-row items-center ios:min-h-11 ios:justify-center ios:rounded-[14px] ios:bg-surface android:min-h-12 android:gap-4 active:opacity-60"
    >
      {Platform.OS === 'android' ? <Icon name="logout" color="danger" /> : null}
      <Text color="danger">{t('signOut')}</Text>
    </Pressable>
  );
}
