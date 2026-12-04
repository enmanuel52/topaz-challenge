import { parseIsoDate as day } from '@/shared/dates';

import {
  emptyDraft,
  hasInvertedAmounts,
  toDraft,
  toFilters,
  withFrom,
  withRange,
  withTo,
} from '../model/filterDraft';
import { NO_FILTERS, type Filters } from '../model/filters';

const draft = emptyDraft('USD');
const [first, second, third] = [day('2026-12-01'), day('2026-12-02'), day('2026-12-03')];

it.each<Filters>([
  NO_FILTERS,
  { date: { from: first, to: third }, amount: null },
  { date: { from: first, to: null }, amount: null },
  { date: { from: null, to: third }, amount: null },
  { date: { from: second, to: second }, amount: { currency: 'BRL', min: 100, max: null } },
  { date: null, amount: { currency: 'UYU', min: null, max: 500 } },
])('keeps %j', (filters) => {
  expect(toFilters(toDraft(filters, 'USD'))).toEqual(filters);
});

it('opens one day in its own mode, and an amount in its own currency', () => {
  const opened = toDraft(
    { date: { from: second, to: second }, amount: { currency: 'BRL', min: 1, max: null } },
    'USD',
  );
  expect(opened).toMatchObject({ mode: 'day', day: second, currency: 'BRL' });
  expect(toDraft(NO_FILTERS, 'UYU')).toMatchObject({ mode: 'range', currency: 'UYU' });
});

it('applies only the mode that is shown', () => {
  const both = { ...draft, day: second, from: first, to: third };
  expect(toFilters({ ...both, mode: 'day' }).date).toEqual({ from: second, to: second });
  expect(toFilters({ ...both, mode: 'range' }).date).toEqual({ from: first, to: third });
});

it('moves the other end of the range along', () => {
  const range = { ...draft, from: first, to: second };
  expect(withFrom(range, third)).toMatchObject({ from: third, to: third });
  expect(withFrom(range, first)).toMatchObject({ from: first, to: second });
  expect(withTo({ ...range, from: second }, first)).toMatchObject({ from: first, to: first });
  expect(withTo(range, third)).toMatchObject({ from: first, to: third });
  expect(withFrom(draft, third)).toMatchObject({ from: third, to: null });
  expect(withTo(draft, third)).toMatchObject({ from: null, to: third });
});

it('takes a preset', () => {
  expect(withRange(draft, { from: first, to: first })).toMatchObject({ mode: 'day', day: first });
  expect(withRange({ ...draft, mode: 'day' }, { from: first, to: third })).toMatchObject({
    mode: 'range',
    from: first,
    to: third,
  });
});

it.each([
  [0, 0, false],
  [500, 0, false],
  [0, 500, false],
  [500, 500, false],
  [501, 500, true],
])('min %i and max %i inverted: %s', (min, max, expected) => {
  expect(hasInvertedAmounts({ ...draft, min, max })).toBe(expected);
});
