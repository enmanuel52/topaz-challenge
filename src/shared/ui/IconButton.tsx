import { Pressable } from 'react-native';

import type { ColorToken } from '@/shared/theme';

import { Icon, type IconName } from './Icon';

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: ColorToken;
  className?: string;
};

/** Meets the minimum touch target: 44 pt on iOS, 48 dp on Android. */
export function IconButton({ icon, label, onPress, color, className = '' }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className={`items-center justify-center rounded-full ios:size-[44px] android:size-[48px] active:opacity-60 ${className}`}
    >
      <Icon name={icon} color={color} />
    </Pressable>
  );
}
