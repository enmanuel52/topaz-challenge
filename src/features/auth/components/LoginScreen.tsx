import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { BrandMark, FormScreen, Text } from '@/shared/ui';

import { LoginForm } from './LoginForm';

export function LoginScreen() {
  const { t } = useTranslation(['auth', 'common']);

  return (
    <FormScreen>
      <View className="flex-row items-center gap-3 px-1 android:px-0">
        <BrandMark />
        <Text variant="title" className="android:font-medium">
          {t('common:appName')}
        </Text>
      </View>
      <View className="gap-2 px-1 pb-7 pt-12 android:px-0 android:pb-8">
        <Text variant="largeTitle" accessibilityRole="header">
          {t('title')}
        </Text>
        <Text color="secondary">{t('subtitle')}</Text>
      </View>
      <LoginForm />
    </FormScreen>
  );
}
