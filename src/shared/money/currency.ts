export const CURRENCIES = ['USD', 'BRL', 'UYU'] as const;

export type Currency = (typeof CURRENCIES)[number];

/** The currency the account is held in. */
export const ACCOUNT_CURRENCY: Currency = 'USD';

export const CURRENCY_SYMBOLS: Record<Currency, string> = { USD: 'US$', BRL: 'R$', UYU: '$U' };

/** An amount in integer cents. Floating point never reaches the app's arithmetic. */
export type Money = { readonly cents: number; readonly currency: Currency };

export function money(cents: number, currency: Currency): Money {
  return { cents, currency };
}
