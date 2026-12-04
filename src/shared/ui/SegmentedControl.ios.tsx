import { Host, Picker, Text } from '@expo/ui/swift-ui';
import { accessibilityLabel, pickerStyle, tag } from '@expo/ui/swift-ui/modifiers';

import { useColorScheme } from '@/shared/theme';

import type { SegmentedControlProps } from './SegmentedControl.types';

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <Host colorScheme={useColorScheme()} matchContents={{ vertical: true }}>
      <Picker<T>
        label={label}
        selection={value}
        onSelectionChange={onChange}
        modifiers={[pickerStyle('segmented'), accessibilityLabel(label)]}
      >
        {options.map((option) => (
          <Text key={option.value} modifiers={[tag(option.value)]}>
            {option.label}
          </Text>
        ))}
      </Picker>
    </Host>
  );
}
