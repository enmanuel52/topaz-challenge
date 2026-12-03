import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { useColor, type ColorToken } from '@/shared/theme';

/** System icons: SF Symbols on iOS and Material Symbols on Android. */
export const ICONS = {
  home: { ios: 'house', android: 'home' },
  list: { ios: 'list.bullet', android: 'list' },
  settings: { ios: 'slider.horizontal.3', android: 'tune' },
  transfer: { ios: 'arrow.up.right', android: 'arrow_outward' },
  eye: { ios: 'eye', android: 'visibility' },
  eyeOff: { ios: 'eye.slash', android: 'visibility_off' },
  lock: { ios: 'lock', android: 'lock' },
  faceId: { ios: 'faceid', android: 'face' },
  fingerprint: { ios: 'touchid', android: 'fingerprint' },
  clock: { ios: 'clock', android: 'schedule' },
  calendar: { ios: 'calendar', android: 'calendar_today' },
  search: { ios: 'magnifyingglass', android: 'search' },
  filter: { ios: 'line.3.horizontal.decrease', android: 'filter_list' },
  check: { ios: 'checkmark', android: 'check' },
  close: { ios: 'xmark', android: 'close' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right' },
  chevronDown: { ios: 'chevron.down', android: 'keyboard_arrow_down' },
  error: { ios: 'exclamationmark.circle', android: 'error' },
  logout: { ios: 'rectangle.portrait.and.arrow.right', android: 'logout' },
} as const satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof ICONS;

type IconProps = { name: IconName; color?: ColorToken; size?: number };

/** Decorative: the control that contains it carries the accessible label. */
export function Icon({ name, color = 'text', size = 24 }: IconProps) {
  return <SymbolView name={ICONS[name]} tintColor={useColor(color)} size={size} aria-hidden />;
}
