import type { IsoDate } from '@/shared/dates';
import type { Currency } from '@/shared/money';

import type { Filters } from './filters';

export type DateMode = 'day' | 'range';

/** The form. Each mode keeps its own dates, so switching back does not lose them. */
export type FilterDraft = {
  mode: DateMode;
  day: IsoDate | null;
  from: IsoDate | null;
  to: IsoDate | null;
  currency: Currency;
  /** In cents. Zero is an empty bound. */
  min: number;
  max: number;
};

export function emptyDraft(currency: Currency): FilterDraft {
  return { mode: 'range', day: null, from: null, to: null, currency, min: 0, max: 0 };
}

/** An applied amount keeps its currency, even if the preferred one changed since. */
export function toDraft({ date, amount }: Filters, preferred: Currency): FilterDraft {
  const draft = emptyDraft(preferred);
  const isDay = date?.from != null && date.from === date.to;
  return {
    ...draft,
    ...(isDay ? { mode: 'day', day: date.from } : date),
    ...(amount && { currency: amount.currency, min: amount.min ?? 0, max: amount.max ?? 0 }),
  };
}

export function toFilters(draft: FilterDraft): Filters {
  const { mode, day, from, to, currency, min, max } = draft;
  const date = mode === 'day' ? { from: day, to: day } : { from, to };
  return {
    date: date.from || date.to ? date : null,
    amount: min || max ? { currency, min: min || null, max: max || null } : null,
  };
}

/** The other end follows, so that a range never ends before it starts. */
export function withFrom(draft: FilterDraft, from: IsoDate): FilterDraft {
  return { ...draft, from, to: draft.to && draft.to < from ? from : draft.to };
}

export function withTo(draft: FilterDraft, to: IsoDate): FilterDraft {
  return { ...draft, to, from: draft.from && draft.from > to ? to : draft.from };
}

/** A single day, such as today, is shown as one. */
export function withRange(draft: FilterDraft, range: { from: IsoDate; to: IsoDate }): FilterDraft {
  return range.from === range.to
    ? { ...draft, mode: 'day', day: range.from }
    : { ...draft, mode: 'range', ...range };
}

export function hasInvertedAmounts({ min, max }: FilterDraft): boolean {
  return min > 0 && max > 0 && min > max;
}
