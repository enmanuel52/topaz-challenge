import { addDays, endOfMonth, startOfMonth, type IsoDate } from '@/shared/dates';
import { convert, type Currency } from '@/shared/money';

import type { Transfer } from '@/entities/transfer';

/** Both ends are included. A missing one leaves that side open. */
export type DateRange = { from: IsoDate | null; to: IsoDate | null };

/** Bounds in the cents of one currency, both included. Other currencies are converted to it. */
export type AmountRange = { currency: Currency; min: number | null; max: number | null };

export type Filters = { date: DateRange | null; amount: AmountRange | null };

export const NO_FILTERS: Filters = { date: null, amount: null };

export function filterTransfers(
  transfers: readonly Transfer[],
  { date, amount }: Filters,
  search: string,
): Transfer[] {
  const term = normalize(search);
  return transfers.filter(
    (transfer) =>
      (term === '' || normalize(transfer.payee.name).includes(term)) &&
      (!date || isInDateRange(transfer.date, date)) &&
      (!amount || isInAmountRange(transfer, amount)),
  );
}

function isInDateRange(date: IsoDate, { from, to }: DateRange): boolean {
  return (!from || date >= from) && (!to || date <= to);
}

function isInAmountRange(transfer: Transfer, { currency, min, max }: AmountRange): boolean {
  const { cents } = convert(transfer.amount, currency);
  return (min === null || cents >= min) && (max === null || cents <= max);
}

/** Ignores case, accents and extra spaces. */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export const DATE_PRESETS = ['today', 'last7Days', 'thisMonth'] as const;
export type DatePreset = (typeof DATE_PRESETS)[number];

export function presetRange(preset: DatePreset, today: IsoDate): { from: IsoDate; to: IsoDate } {
  switch (preset) {
    case 'today':
      return { from: today, to: today };
    case 'last7Days':
      return { from: addDays(today, -6), to: today };
    case 'thisMonth':
      return { from: startOfMonth(today), to: endOfMonth(today) };
  }
}
