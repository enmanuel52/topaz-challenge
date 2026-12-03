import { Host, Switch as ComposeSwitch } from '@expo/ui/jetpack-compose';
import { semantics } from '@expo/ui/jetpack-compose/modifiers';

import { useColor, useColorScheme } from '@/shared/theme';

import type { SwitchProps } from './Switch.types';

export function Switch({ label, value, onChange }: SwitchProps) {
  const colors = { checkedTrackColor: useColor('accent'), checkedThumbColor: useColor('onAccent') };
  return (
    <Host colorScheme={useColorScheme()} matchContents>
      <ComposeSwitch
        value={value}
        onCheckedChange={onChange}
        colors={colors}
        modifiers={[semantics({ contentDescription: label })]}
      />
    </Host>
  );
}
