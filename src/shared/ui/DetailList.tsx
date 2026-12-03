import { View } from 'react-native';

import { Text } from './Text';

const BADGES = {
  done: { box: 'bg-soft', text: 'onSoft' },
  scheduled: { box: 'bg-scheduled-soft', text: 'scheduled' },
} as const;

type BadgeTone = keyof typeof BADGES;

export function Badge({ label, tone }: { label: string; tone: BadgeTone }) {
  return (
    <View className={`rounded-lg px-2.5 py-1 ${BADGES[tone].box}`}>
      <Text variant="fieldLabel" color={BADGES[tone].text}>
        {label}
      </Text>
    </View>
  );
}

type DetailListProps = {
  rows: readonly { label: string; value: string; badge?: BadgeTone }[];
};

/** Labels and values, each pair read as one. */
export function DetailList({ rows }: DetailListProps) {
  return (
    <View className="ios:rounded-[14px] ios:bg-surface ios:pl-4">
      {rows.map(({ label, value, badge }, index) => (
        <View
          key={label}
          accessible
          accessibilityLabel={`${label}: ${value}`}
          className={`min-h-[56px] flex-row flex-wrap content-center items-center justify-between gap-x-4 border-line py-2 ios:pr-4 ${index < rows.length - 1 ? 'border-b' : ''}`}
        >
          <Text variant="caption" color="secondary">
            {label}
          </Text>
          {badge ? (
            <Badge label={value} tone={badge} />
          ) : (
            <Text variant="row" tabular>
              {value}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}
