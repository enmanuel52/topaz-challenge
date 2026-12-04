import { useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/** Reads a message out on iOS, which has no live regions. On Android the region does it. */
export function useAnnounce(message: string | undefined) {
  useEffect(() => {
    if (message && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
  }, [message]);
}
