import { useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

import { FadeIn } from './motion';
import { Text } from './Text';

type FormMessageProps = { message: string | undefined; tone?: 'danger' | 'secondary' };

/** Announced to screen readers when it appears or changes. */
export function FormMessage({ message, tone = 'danger' }: FormMessageProps) {
  useEffect(() => {
    // iOS has no live regions.
    if (message && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
  }, [message]);

  if (!message) return null;
  return (
    <FadeIn>
      <Text
        variant="caption"
        color={tone}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        className="px-4"
      >
        {message}
      </Text>
    </FadeIn>
  );
}
