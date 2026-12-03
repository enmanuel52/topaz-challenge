import type { Language } from '@/shared/i18n/languages';

import { CURRENCY_SYMBOLS, money, type Currency, type Money } from './currency';

const SEPARATORS: Record<Language, { group: string; decimal: string }> = {
  es: { group: '.', decimal: ',' },
  'pt-BR': { group: '.', decimal: ',' },
  en: { group: ',', decimal: '.' },
};

/** Keeps the sign, symbol and digits on one line. */
const NBSP = ' ';

type FormatOptions = {
  /** `negative` adds a minus to any amount, as in the list of outgoing transfers. */
  sign?: 'auto' | 'negative';
};

/**
 * Formats as in the design: R$ 1.250,00 in Spanish and Portuguese, R$1,250.00 in English.
 * Intl is not used because it renders BRL in Spanish as "1250,00 BRL".
 */
export function formatMoney(
  { cents, currency }: Money,
  language: Language,
  { sign = 'auto' }: FormatOptions = {},
): string {
  const { group, decimal } = SEPARATORS[language];
  const absolute = Math.abs(cents);
  const whole = String(Math.floor(absolute / 100)).replace(/\B(?=(\d{3})+$)/g, group);
  const fraction = String(absolute % 100).padStart(2, '0');
  const space = language === 'en' ? '' : NBSP;
  const prefix = cents < 0 || sign === 'negative' ? `−${NBSP}` : '';

  return `${prefix}${CURRENCY_SYMBOLS[currency]}${space}${whole}${decimal}${fraction}`;
}

/** 999,999,999.99: far above any real transfer and safe as an integer. */
const MAX_DIGITS = 11;

/** Reads masked input where digits fill from the cents: typing 1 2 5 gives 1.25. */
export function parseMoneyInput(text: string, currency: Currency): Money {
  const digits = text.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_DIGITS);
  return money(Number(digits || '0'), currency);
}
