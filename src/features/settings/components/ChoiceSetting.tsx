import { Platform, View } from 'react-native';

import { Group, RadioGroup, Text } from '@/shared/ui';

type ChoiceSettingProps<T extends string> = {
  title: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** A group of its own on iOS, and a titled part of "Preferences" on Android. */
export function ChoiceSetting<T extends string>({ title, ...choice }: ChoiceSettingProps<T>) {
  const radios = <RadioGroup label={title} {...choice} />;

  if (Platform.OS === 'ios') return <Group title={title}>{radios}</Group>;
  return (
    <View className="gap-1">
      <Text>{title}</Text>
      <View className="-ml-3">{radios}</View>
    </View>
  );
}
