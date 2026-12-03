import { Platform, Pressable, View } from 'react-native';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type ChipProps = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  icon?: IconName;
  trailingIcon?: IconName;
  /** Adds a button that removes what the chip stands for. */
  remove?: { label: string; onPress: () => void };
};

/** A capsule on iOS and a Material chip on Android. Its touch target is taller than it looks. */
export function Chip({ label, onPress, selected = false, icon, trailingIcon, remove }: ChipProps) {
  const color = selected ? 'onSoft' : Platform.OS === 'ios' ? 'text' : 'textSecondary';
  const textColor = color === 'textSecondary' ? 'secondary' : color;
  const box = selected
    ? 'bg-soft android:border android:border-transparent'
    : 'ios:bg-surface android:border android:border-line';

  return (
    <View
      className={`flex-row items-center ios:min-h-[34px] ios:rounded-[17px] android:min-h-[32px] android:rounded-[8px] ${box}`}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected }}
        onPress={onPress}
        hitSlop={{ top: 8, bottom: 8 }}
        className={`flex-row items-center gap-1.5 py-1 pl-3 active:opacity-60 ${remove ? 'pr-1' : 'pr-3'}`}
      >
        {icon ? <Icon name={icon} color={color} size={16} /> : null}
        <Text variant="chip" color={textColor} tabular className={selected ? 'font-semibold' : ''}>
          {label}
        </Text>
        {trailingIcon ? <Icon name={trailingIcon} color={color} size={14} /> : null}
      </Pressable>
      {remove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={remove.label}
          onPress={remove.onPress}
          hitSlop={{ top: 8, bottom: 8, right: 8 }}
          className="min-h-[32px] items-center justify-center pl-1 pr-2.5 active:opacity-60"
        >
          <Icon name="close" color={color} size={14} />
        </Pressable>
      ) : null}
    </View>
  );
}
