import { useWindowDimensions } from 'react-native';

/** From this size on, text that shares a row with other text gets a row of its own. */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale >= 1.5;
}
