import { ActivityIndicator, Platform, Pressable } from 'react-native';

import { useColor, type ColorToken } from '@/shared/theme';

import { Icon, type IconName } from './Icon';
import { Text, type TextColor } from './Text';

const VARIANTS = {
  primary: { box: 'bg-accent', text: 'onAccent', color: 'onAccent' },
  secondary: {
    box: 'ios:bg-soft android:border android:border-outline',
    text: Platform.OS === 'ios' ? 'onSoft' : 'accent',
    color: 'accent',
  },
  plain: { box: '', text: 'accent', color: 'accent' },
} as const satisfies Record<string, { box: string; text: TextColor; color: ColorToken }>;

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: keyof typeof VARIANTS;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  testID?: string;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  className = '',
  testID,
}: ButtonProps) {
  const styles = VARIANTS[variant];
  const spinnerColor = useColor(styles.color);
  const inactive = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      className={`min-h-[52px] flex-row items-center justify-center gap-2.5 px-4 py-2 ios:rounded-[14px] android:rounded-[26px] active:opacity-80 ${styles.box} ${disabled ? 'opacity-40' : ''} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} />
      ) : (
        <>
          {icon ? <Icon name={icon} color={styles.color} size={22} /> : null}
          <Text variant="headline" color={styles.text} className="text-center">
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}
