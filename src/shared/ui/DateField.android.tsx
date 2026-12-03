import { DatePickerDialog, Host } from '@expo/ui/jetpack-compose';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { formatDate, fromUtcDate, toLocalDate, toUtcDate } from '@/shared/dates';
import { useLanguage } from '@/shared/i18n';
import { useColor, useColorScheme } from '@/shared/theme';

import type { DateFieldProps } from './DateField.types';
import { Icon } from './Icon';
import { Text } from './Text';

/** An outlined field that opens the Material date dialog. */
export function DateField({ label, value, onChange, placeholder, min, max }: DateFieldProps) {
  const { t } = useTranslation();
  const language = useLanguage();
  const colorScheme = useColorScheme();
  const [isOpen, setIsOpen] = useState(false);
  const accent = useColor('accent');
  const surface = useColor('surface');
  const onAccent = useColor('onAccent');
  const shown = value ? formatDate(value, language) : placeholder;

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: shown }}
        onPress={() => setIsOpen(true)}
        className="min-h-[56px] flex-row items-center justify-between rounded-[4px] border border-outline px-3.5 active:opacity-80"
      >
        <Text
          aria-hidden
          variant="fieldLabel"
          color="secondary"
          className="absolute -top-[10px] left-2.5 bg-bg px-1"
        >
          {label}
        </Text>
        <Text tabular color={value ? 'text' : 'secondary'}>
          {shown}
        </Text>
        <Icon name="calendar" color="textSecondary" />
      </Pressable>
      {isOpen ? (
        <Host colorScheme={colorScheme} matchContents>
          <DatePickerDialog
            // The dialog reads and reports days at UTC midnight, but reads its limits as local days.
            initialDate={value ? toUtcDate(value).toISOString() : null}
            selectableDates={{
              start: min ? toLocalDate(min) : undefined,
              end: max ? toLocalDate(max) : undefined,
            }}
            confirmButtonLabel={t('actions.accept')}
            dismissButtonLabel={t('actions.cancel')}
            color={accent}
            elementColors={{
              containerColor: surface,
              selectedDayContainerColor: accent,
              selectedDayContentColor: onAccent,
              todayContentColor: accent,
              todayDateBorderColor: accent,
            }}
            onDateSelected={(date) => {
              setIsOpen(false);
              onChange(fromUtcDate(date));
            }}
            onDismissRequest={() => setIsOpen(false)}
          />
        </Host>
      ) : null}
    </View>
  );
}
