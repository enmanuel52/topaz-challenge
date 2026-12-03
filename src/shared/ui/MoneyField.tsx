import { Platform } from 'react-native';

import { useLanguage } from '@/shared/i18n';
import { formatMoney, money, parseMoneyInput, type Currency } from '@/shared/money';

import { TextField } from './TextField';

type MoneyFieldProps = {
  label: string;
  currency: Currency;
  /** Zero is shown as empty. */
  cents: number;
  onChange: (cents: number) => void;
  error?: string;
  invalid?: boolean;
  separator?: boolean;
};

/** Digits fill in from the cents, so there is no decimal separator to type. */
export function MoneyField({ currency, cents, onChange, ...props }: MoneyFieldProps) {
  const language = useLanguage();
  const value = cents === 0 ? '' : formatMoney(money(cents, currency), language);

  return (
    <TextField
      {...props}
      value={value}
      placeholder={formatMoney(money(0, currency), language)}
      onChangeText={(text) => onChange(parseMoneyInput(text, currency).cents)}
      // Editing in the middle would shift the digits: the cursor stays at the end.
      selection={{ start: value.length, end: value.length }}
      keyboardType="number-pad"
      autoComplete="off"
      style={{
        fontVariant: ['tabular-nums'],
        textAlign: Platform.OS === 'ios' ? 'right' : 'left',
      }}
    />
  );
}
