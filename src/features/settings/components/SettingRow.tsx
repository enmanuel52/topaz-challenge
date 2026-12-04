import { Platform, View } from 'react-native';

import { Icon, Text, type IconName } from '@/shared/ui';

type SettingRowProps = {
  icon: IconName;
  /** Of the icon's tile on iOS. */
  tone: 'accent' | 'neutral';
  label: string;
  /** Under the label on Android, and at the end of the row on iOS. */
  value?: string;
  /** Only Android has room for it. */
  hint?: string;
  separator?: boolean;
  children?: React.ReactNode;
};

export function SettingRow({
  icon,
  tone,
  label,
  value,
  hint,
  separator = false,
  children,
}: SettingRowProps) {
  if (Platform.OS === 'android') {
    const detail = value ?? hint;
    return (
      <View className="min-h-[56px] flex-row items-center gap-4">
        <Icon name={icon} color="textSecondary" />
        <View className="flex-1 gap-0.5">
          <Text>{label}</Text>
          {detail ? (
            <Text variant="caption" color="secondary">
              {detail}
            </Text>
          ) : null}
        </View>
        {children}
      </View>
    );
  }
  return (
    <View
      className={`min-h-[44px] flex-row items-center gap-3 border-line py-1 pr-4 ${separator ? 'border-b' : ''}`}
    >
      <View
        className={`size-[30px] items-center justify-center rounded-[7px] ${tone === 'accent' ? 'bg-accent' : 'bg-[#58615D] dark:bg-[#3A433F]'}`}
      >
        <Icon name={icon} color={tone === 'accent' ? 'onAccent' : 'heroText'} size={19} />
      </View>
      <View className="flex-1 flex-row flex-wrap items-center justify-between gap-x-3">
        <Text>{label}</Text>
        {value ? <Text color="secondary">{value}</Text> : null}
      </View>
      {children}
    </View>
  );
}
