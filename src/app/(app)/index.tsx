import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { firstName, useSessionStore, useSignOut } from '@/features/auth';
import { Button, Text } from '@/shared/ui';

/** Stands in for the home screen. */
export default function Index() {
  const { t } = useTranslation(['auth', 'common']);
  const user = useSessionStore((state) => state.user);
  const signOut = useSignOut();

  return (
    <View className="flex-1 items-center justify-center gap-4 bg-bg">
      <Text variant="title">{t('common:appName')}</Text>
      <Text>{user ? firstName(user) : ''}</Text>
      <Button variant="plain" label={t('signOut')} onPress={signOut} />
    </View>
  );
}
