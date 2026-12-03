import { DatePicker, Host } from '@expo/ui/swift-ui';
import { accessibilityLabel, environment, labelsHidden, tint } from '@expo/ui/swift-ui/modifiers';
import { Pressable, View } from 'react-native';

import { today, toIsoDate, toLocalDate } from '@/shared/dates';
import { useLanguage } from '@/shared/i18n';
import { useColor, useColorScheme } from '@/shared/theme';

import { clampDate, type DateFieldProps } from './DateField.types';
import { Text } from './Text';

/** A list row with the compact system picker, which works in local dates. */
export function DateField({ label, value, onChange, placeholder, min, max }: DateFieldProps) {
  const language = useLanguage();
  const colorScheme = useColorScheme();
  const accent = useColor('accent');

  return (
    <View className="min-h-[52px] flex-row items-center justify-between gap-3 pr-4">
      <Text aria-hidden>{label}</Text>
      {value ? (
        <Host colorScheme={colorScheme} matchContents>
          <DatePicker
            title={label}
            selection={toLocalDate(value)}
            range={{
              start: min ? toLocalDate(min) : undefined,
              end: max ? toLocalDate(max) : undefined,
            }}
            displayedComponents={['date']}
            onDateChange={(date) => onChange(toIsoDate(date))}
            modifiers={[
              labelsHidden(),
              tint(accent),
              environment('locale', language),
              accessibilityLabel(label),
            ]}
          />
        </Host>
      ) : (
        // The system picker cannot be empty: the first tap fills it in.
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityValue={{ text: placeholder }}
          onPress={() => onChange(clampDate(today(), min, max))}
          className="min-h-[44px] justify-center active:opacity-60"
        >
          <Text color="accent">{placeholder}</Text>
        </Pressable>
      )}
    </View>
  );
}
