import { Pressable } from 'react-native';

import { Icon, Text } from '@/shared/ui';

type TransferFabProps = { label: string; onPress: () => void };

/** Android: the extended floating action button. */
export function TransferFab({ label, onPress }: TransferFabProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ elevation: 4 }}
      className="absolute bottom-4 right-4 min-h-[56px] flex-row items-center gap-3 rounded-[16px] bg-accent pl-4 pr-5 active:opacity-90"
    >
      <Icon name="transfer" color="onAccent" />
      <Text variant="headline" color="onAccent">
        {label}
      </Text>
    </Pressable>
  );
}
