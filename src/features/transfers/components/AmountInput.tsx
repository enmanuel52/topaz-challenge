import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, TextInput, View } from 'react-native';

import { useLanguage } from '@/shared/i18n';
import { formatMoney, money, parseMoneyInput, type Currency } from '@/shared/money';
import { useColor } from '@/shared/theme';
import { FormMessage, Text } from '@/shared/ui';

type AmountInputProps = {
  currency: Currency;
  cents: number;
  onChange: (cents: number) => void;
  /** Under the amount, unless there is an error. */
  hint?: string;
  error?: string;
  editable: boolean;
};

/** The large amount. Digits fill in from the cents. */
export function AmountInput({
  currency,
  cents,
  onChange,
  hint,
  error,
  editable,
}: AmountInputProps) {
  const { t } = useTranslation('transfers');
  const language = useLanguage();
  const [isFocused, setIsFocused] = useState(false);
  const placeholderColor = useColor('textSecondary');
  const cursorColor = useColor('accent');
  const value = cents === 0 ? '' : formatMoney(money(cents, currency), language);
  const isIos = Platform.OS === 'ios';

  const input = (
    <TextInput
      accessibilityLabel={t('amount')}
      accessibilityHint={error ?? hint}
      value={value}
      placeholder={formatMoney(money(0, currency), language)}
      placeholderTextColor={placeholderColor}
      selectionColor={cursorColor}
      onChangeText={(text) => onChange(parseMoneyInput(text, currency).cents)}
      selection={{ start: value.length, end: value.length }}
      keyboardType="number-pad"
      autoComplete="off"
      editable={editable}
      maxFontSizeMultiplier={1.4}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      className="py-0 text-text ios:w-full ios:text-center ios:text-[44px] ios:font-semibold android:flex-1 android:text-[32px]"
      style={{ fontVariant: ['tabular-nums'] }}
    />
  );

  const below = error ? (
    <FormMessage message={error} />
  ) : hint ? (
    <Text variant="caption" color="secondary" tabular className="px-4">
      {hint}
    </Text>
  ) : null;

  if (isIos) {
    return (
      <View className="items-center gap-1">
        <Text aria-hidden variant="caption" color={error ? 'danger' : 'secondary'}>
          {t('amount')}
        </Text>
        {input}
        {below}
      </View>
    );
  }

  const border = error
    ? 'border-2 border-danger'
    : isFocused
      ? 'border-2 border-accent'
      : 'border border-outline';

  return (
    <View className="gap-1">
      <View className={`min-h-[72px] flex-row items-center rounded-[4px] px-3.5 ${border}`}>
        <Text
          aria-hidden
          variant="fieldLabel"
          maxFontSizeMultiplier={1.3}
          color={error ? 'danger' : isFocused ? 'accent' : 'secondary'}
          className="absolute -top-[10px] left-2.5 bg-bg px-1"
        >
          {t('amount')}
        </Text>
        {input}
      </View>
      {below}
    </View>
  );
}
