import { money, type Currency, type Money } from './currency';

/**
 * Units of each currency per 1 USD, times 1,000,000.
 * Fixed rates from open.er-api.com, published 2026-12-03.
 */
export const RATES_PER_USD_MICRO: Record<Currency, bigint> = {
  USD: 1_000_000n,
  BRL: 5_589_458n,
  UYU: 40_837_565n,
};

/** Converts once, through USD, rounding half away from zero to a whole cent. */
export function convert(amount: Money, to: Currency): Money {
  if (amount.currency === to) return amount;

  const numerator = BigInt(amount.cents) * RATES_PER_USD_MICRO[to];
  const denominator = RATES_PER_USD_MICRO[amount.currency];
  const sign = numerator < 0n ? -1n : 1n;
  const rounded = (numerator * sign * 2n + denominator) / (denominator * 2n);

  return money(Number(rounded * sign), to);
}
