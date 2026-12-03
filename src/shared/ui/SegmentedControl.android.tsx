import {
  Host,
  SegmentedButton,
  SingleChoiceSegmentedButtonRow,
  Text,
} from '@expo/ui/jetpack-compose';
import { fillMaxWidth, weight } from '@expo/ui/jetpack-compose/modifiers';

import { useColor, useColorScheme } from '@/shared/theme';

import type { SegmentedControlProps } from './SegmentedControl.types';

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const outline = useColor('outline');
  const colors = {
    activeContainerColor: useColor('soft'),
    activeContentColor: useColor('onSoft'),
    inactiveContentColor: useColor('text'),
    inactiveContainerColor: useColor('bg'),
    activeBorderColor: outline,
    inactiveBorderColor: outline,
  };

  return (
    <Host colorScheme={useColorScheme()} matchContents={{ vertical: true }}>
      <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
        {options.map((option) => (
          <SegmentedButton
            key={option.value}
            selected={option.value === value}
            onClick={() => onChange(option.value)}
            colors={colors}
            modifiers={[weight(1)]}
          >
            <SegmentedButton.Label>
              <Text>{option.label}</Text>
            </SegmentedButton.Label>
          </SegmentedButton>
        ))}
      </SingleChoiceSegmentedButtonRow>
    </Host>
  );
}
