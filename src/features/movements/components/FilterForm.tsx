import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';

import { today as todayOf } from '@/shared/dates';
import { CURRENCIES } from '@/shared/money';
import { Chip, DateField, Group, MoneyField, SegmentedControl, Text } from '@/shared/ui';

import {
  hasInvertedAmounts,
  toFilters,
  withFrom,
  withRange,
  withTo,
  type FilterDraft,
} from '../model/filterDraft';
import { DATE_PRESETS, presetRange, type DatePreset } from '../model/filters';

type FilterFormProps = { draft: FilterDraft; onChange: (draft: FilterDraft) => void };

export function FilterForm(props: FilterFormProps) {
  return (
    <View className="ios:gap-[18px] android:gap-5">
      <DateFilter {...props} />
      <AmountFilter {...props} />
    </View>
  );
}

function DateFilter({ draft, onChange }: FilterFormProps) {
  const { t } = useTranslation('movements');
  const today = todayOf();
  const applied = toFilters(draft).date;
  const placeholder = t('filters.anyDate');

  function isSelected(preset: DatePreset) {
    const range = presetRange(preset, today);
    return applied?.from === range.from && applied.to === range.to;
  }

  return (
    <View className="gap-3">
      <Group title={t('filters.date')}>
        <View className="ios:border-b ios:border-line ios:py-3 ios:pr-4">
          <SegmentedControl
            label={t('filters.dateMode')}
            options={[
              { value: 'day', label: t('filters.oneDay') },
              { value: 'range', label: t('filters.range') },
            ]}
            value={draft.mode}
            onChange={(mode) => onChange({ ...draft, mode })}
          />
        </View>
        {draft.mode === 'day' ? (
          <DateField
            label={t('filters.day')}
            value={draft.day}
            placeholder={placeholder}
            onChange={(day) => onChange({ ...draft, day })}
          />
        ) : (
          <View className="android:flex-row android:gap-3">
            <View className="android:flex-1 ios:border-b ios:border-line">
              <DateField
                label={t('filters.from')}
                value={draft.from}
                placeholder={placeholder}
                onChange={(from) => onChange(withFrom(draft, from))}
              />
            </View>
            <View className="android:flex-1">
              <DateField
                label={t('filters.to')}
                value={draft.to}
                placeholder={placeholder}
                onChange={(to) => onChange(withTo(draft, to))}
              />
            </View>
          </View>
        )}
      </Group>
      <View className="flex-row flex-wrap gap-2 ios:px-1">
        {DATE_PRESETS.map((preset) => (
          <Chip
            key={preset}
            label={t(`filters.presets.${preset}`)}
            selected={isSelected(preset)}
            onPress={() => onChange(withRange(draft, presetRange(preset, today)))}
          />
        ))}
      </View>
    </View>
  );
}

function AmountFilter({ draft, onChange }: FilterFormProps) {
  const { t } = useTranslation('movements');
  const inverted = hasInvertedAmounts(draft);

  return (
    <Group title={t('filters.amount')}>
      <View className="ios:border-b ios:border-line ios:py-3 ios:pr-4">
        <SegmentedControl
          label={t('filters.currency')}
          options={CURRENCIES.map((value) => ({ value, label: value }))}
          value={draft.currency}
          onChange={(currency) => onChange({ ...draft, currency })}
        />
      </View>
      <View className="android:flex-row android:gap-3">
        <View className="android:flex-1">
          <MoneyField
            label={t('filters.min')}
            currency={draft.currency}
            cents={draft.min}
            onChange={(min) => onChange({ ...draft, min })}
            invalid={inverted}
            separator
          />
        </View>
        <View className="android:flex-1">
          <MoneyField
            label={t('filters.max')}
            currency={draft.currency}
            cents={draft.max}
            onChange={(max) => onChange({ ...draft, max })}
            invalid={inverted}
          />
        </View>
      </View>
      {inverted ? (
        <Text
          variant="caption"
          color="danger"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          className={Platform.OS === 'ios' ? 'pb-3 pr-4' : 'px-4'}
        >
          {t('filters.inverted')}
        </Text>
      ) : null}
    </Group>
  );
}
