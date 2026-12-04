import { Host, Toggle } from '@expo/ui/swift-ui';
import { accessibilityLabel, labelsHidden, tint } from '@expo/ui/swift-ui/modifiers';

import { useColor, useColorScheme } from '@/shared/theme';

import type { SwitchProps } from './Switch.types';

export function Switch({ label, value, onChange }: SwitchProps) {
  const accent = useColor('accent');
  return (
    <Host colorScheme={useColorScheme()} matchContents>
      <Toggle
        label={label}
        isOn={value}
        onIsOnChange={onChange}
        modifiers={[labelsHidden(), tint(accent), accessibilityLabel(label)]}
      />
    </Host>
  );
}
