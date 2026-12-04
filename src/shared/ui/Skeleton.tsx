import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Pulse } from './motion';

type LoadingProps = { children: React.ReactNode; className?: string };

/** Holds the skeletons of one thing that loads, read by screen readers as a single element. */
export function Loading({ children, className = '' }: LoadingProps) {
  const { t } = useTranslation();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={t('loading')}>
      <Pulse>
        <View className={className}>{children}</View>
      </Pulse>
    </View>
  );
}

/** A shape in place of content. Use it inside `Loading`. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <View className={`rounded-lg bg-surface-2 ${className}`} />;
}
