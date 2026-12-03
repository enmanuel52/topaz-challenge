import { money, type Currency, type Money } from './currency';

/** The API sends decimals (1250.5). These are the only places they are converted. */
export function fromApiAmount(value: number, currency: Currency): Money {
  return money(Math.round(value * 100), currency);
}

export function toApiAmount({ cents }: Money): number {
  return cents / 100;
}
