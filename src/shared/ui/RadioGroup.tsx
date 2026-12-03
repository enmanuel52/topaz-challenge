import { Platform, Pressable, View } from 'react-native';

import { Icon } from './Icon';
import { Text } from './Text';

type RadioGroupProps<T extends string | number> = {
  /** Read by screen readers as the name of the group. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Rows of one list with a check mark on iOS, and radio buttons on Android. */
export function RadioGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: RadioGroupProps<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((option, index) => {
        const isSelected = option.value === value;
        const isLast = index === options.length - 1;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            onPress={() => onChange(option.value)}
            className={`flex-row items-center border-line ios:min-h-[44px] ios:justify-between ios:pr-4 android:min-h-[48px] android:gap-1 active:opacity-60 ${isLast ? '' : 'ios:border-b'}`}
          >
            {Platform.OS === 'android' ? <RadioMark isSelected={isSelected} /> : null}
            <Text className="shrink">{option.label}</Text>
            {Platform.OS === 'ios' && isSelected ? (
              <Icon name="check" color="accent" size={20} />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

function RadioMark({ isSelected }: { isSelected: boolean }) {
  return (
    <View className="size-[48px] items-center justify-center">
      <View
        className={`size-[20px] items-center justify-center rounded-full border-2 ${isSelected ? 'border-accent' : 'border-text-2'}`}
      >
        {isSelected ? <View className="size-[10px] rounded-full bg-accent" /> : null}
      </View>
    </View>
  );
}
