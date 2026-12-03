import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

export function Skeleton({ className = '' }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t('loading')}
      className={`rounded-lg bg-surface-2 ${className}`}
    />
  );
}
