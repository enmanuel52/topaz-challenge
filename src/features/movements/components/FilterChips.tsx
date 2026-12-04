import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Platform, ScrollView, View } from 'react-native';

import { formatDate, formatDayMonth, formatDayRange, type IsoDate } from '@/shared/dates';
import { useLanguage } from '@/shared/i18n';
import { formatMoney, money } from '@/shared/money';
import { Chip, IconButton } from '@/shared/ui';

import { useFilterStore } from '../model/filterStore';
import type { AmountRange, DateRange } from '../model/filters';

const open = () => router.navigate('/filters');

/** What is applied, and the ways into the filters. Scrolls when it does not fit. */
export function FilterChips({ today }: { today: IsoDate }) {
  const { t } = useTranslation('movements');
  const date = useFilterStore((state) => state.date);
  const amount = useFilterStore((state) => state.amount);
  const clear = useFilterStore((state) => state.clear);
  const dateLabel = useDateLabel(date, today);
  const amountLabel = useAmountLabel(amount);
  const isIos = Platform.OS === 'ios';

  return (
    <View className="flex-row items-center gap-2">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="flex-1"
        contentContainerClassName="items-center gap-2 py-2"
      >
        {dateLabel ? (
          <Chip
            selected
            icon={isIos ? 'calendar' : 'check'}
            label={dateLabel}
            onPress={open}
            remove={{ label: t('chips.removeDate'), onPress: () => clear('date') }}
          />
        ) : (
          <Chip label={t('filters.date')} trailingIcon="chevronDown" onPress={open} />
        )}
        {amountLabel ? (
          <Chip
            selected
            icon={isIos ? undefined : 'check'}
            label={amountLabel}
            onPress={open}
            remove={{ label: t('chips.removeAmount'), onPress: () => clear('amount') }}
          />
        ) : (
          <Chip label={t('filters.amount')} trailingIcon="chevronDown" onPress={open} />
        )}
        {isIos ? null : <Chip icon="filter" label={t('filters.title')} onPress={open} />}
      </ScrollView>
      {isIos ? (
        <IconButton
          icon="filter"
          label={t('filters.title')}
          onPress={open}
          className="bg-surface"
        />
      ) : null}
    </View>
  );
}

function useDateLabel(range: DateRange | null, today: IsoDate): string | null {
  const { t } = useTranslation(['movements', 'common']);
  const language = useLanguage();
  if (!range) return null;

  const { from, to } = range;
  const format = (date: IsoDate) =>
    date.slice(0, 4) === today.slice(0, 4)
      ? formatDayMonth(date, language)
      : formatDate(date, language);

  if (from && to) {
    if (from !== to) return formatDayRange(from, to, language);
    return from === today ? t('common:today') : format(from);
  }
  if (from) return t('chips.from', { value: format(from) });
  return to ? t('chips.upTo', { value: format(to) }) : null;
}

function useAmountLabel(range: AmountRange | null): string | null {
  const { t } = useTranslation('movements');
  const language = useLanguage();
  if (!range) return null;

  const { currency, min, max } = range;
  const format = (cents: number) => formatMoney(money(cents, currency), language);

  if (min !== null && max !== null) return `${format(min)} – ${format(max)}`;
  if (min !== null) return t('chips.from', { value: format(min) });
  return max !== null ? t('chips.upTo', { value: format(max) }) : null;
}
