import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '@/shared/ui';

/** Stands in for a screen that is not built yet. */
export function ComingSoon({ title, children }: { title: string; children?: React.ReactNode }) {
  const { t } = useTranslation('home');
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-bg">
      <Text variant="title" accessibilityRole="header">
        {title}
      </Text>
      <Text color="secondary">{t('comingSoon')}</Text>
      {children}
    </View>
  );
}
