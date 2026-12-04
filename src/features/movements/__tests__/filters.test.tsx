import { act, renderHook } from '@testing-library/react-native';

import { parseIsoDate as day } from '@/shared/dates';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { money, type Currency } from '@/shared/money';

import { createTestApi } from '../../../../test/createTestApi';
import { useFilterReset } from '../hooks/useFilterReset';
import { useFilterStore } from '../model/filterStore';
import { filterTransfers, NO_FILTERS, presetRange, type Filters } from '../model/filters';
import type { Transfer } from '@/entities/transfer';

function transfer(
  id: number,
  name: string,
  date: string,
  cents: number,
  currency: Currency,
): Transfer {
  return {
    id,
    date: day(date),
    amount: money(cents, currency),
    payee: { document: '05234187608', name },
  };
}

const TRANSFERS = [
  transfer(1, 'María González', '2026-12-03', 10_000, 'USD'),
  transfer(2, 'Pedro Alves', '2026-12-02', 10_000, 'BRL'),
  transfer(3, 'Carlos Méndez', '2026-12-01', 408_376, 'UYU'),
  transfer(4, 'Joana Silva', '2026-12-15', 55_895, 'BRL'),
];

function ids(filters: Partial<Filters>, search = '') {
  return filterTransfers(TRANSFERS, { ...NO_FILTERS, ...filters }, search).map(({ id }) => id);
}

describe('by name', () => {
  it.each([
    ['', [1, 2, 3, 4]],
    ['   ', [1, 2, 3, 4]],
    ['maria', [1]],
    ['GONZÁLEZ', [1]],
    ['mendez', [3]],
    ['  pedro   alves ', [2]],
    ['zzz', []],
    ['.*', []],
  ])('%j', (search, expected) => {
    expect(ids({}, search)).toEqual(expected);
  });
});

describe('by date', () => {
  it.each([
    ['2026-12-02', '2026-12-02', [2]],
    ['2026-12-01', '2026-12-03', [1, 2, 3]],
    ['2026-12-03', null, [1, 4]],
    [null, '2026-12-02', [2, 3]],
    [null, null, [1, 2, 3, 4]],
    ['2026-12-04', '2026-12-14', []],
  ])('%s to %s', (from, to, expected) => {
    expect(ids({ date: { from: from ? day(from) : null, to: to ? day(to) : null } })).toEqual(
      expected,
    );
  });
});

describe('by amount', () => {
  it.each<[Currency, number | null, number | null, number[]]>([
    ['USD', 10_000, 10_000, [1, 3, 4]],
    ['USD', 10_001, null, []],
    ['USD', null, 9_999, [2]],
    ['BRL', 10_000, 10_000, [2]],
    ['BRL', 55_895, 55_895, [1, 3, 4]],
    ['UYU', null, null, [1, 2, 3, 4]],
  ])('in %s, %s to %s', (currency, min, max, expected) => {
    expect(ids({ amount: { currency, min, max } })).toEqual(expected);
  });
});

it('requires every filter at once', () => {
  const date = { from: day('2026-12-01'), to: day('2026-12-03') };
  const amount = { currency: 'USD', min: 10_000, max: null } as const;
  expect(ids({ date, amount })).toEqual([1, 3]);
  expect(ids({ date, amount }, 'carlos')).toEqual([3]);
});

it.each([
  ['today', '2026-12-03', '2026-12-03'],
  ['last7Days', '2026-11-27', '2026-12-03'],
  ['thisMonth', '2026-12-01', '2026-12-31'],
] as const)('%s is %s to %s', (preset, from, to) => {
  expect(presetRange(preset, day('2026-12-03'))).toEqual({ from, to });
});

describe('the store', () => {
  const date = { from: day('2026-12-01'), to: null };
  const amount = { currency: 'USD', min: 1, max: null } as const;

  beforeEach(() => useFilterStore.getState().reset());

  it('applies, clears one and resets all', () => {
    const { apply, clear, reset, setSearch } = useFilterStore.getState();
    apply({ date, amount });
    setSearch('ana');
    clear('date');
    expect(useFilterStore.getState()).toMatchObject({ date: null, amount, search: 'ana' });
    reset();
    expect(useFilterStore.getState()).toMatchObject({ date: null, amount: null, search: '' });
  });

  it('is emptied when the session ends', async () => {
    const { api, wrapper } = createTestApi();
    await renderHook(() => useFilterReset(), { wrapper });
    api.session.start('token');
    useFilterStore.getState().apply({ date, amount });
    api.session.end('logout');
    expect(useFilterStore.getState().date).toBeNull();
  });
});

it('waits for the value to settle', async () => {
  jest.useFakeTimers();
  const { result, rerender } = await renderHook(
    ({ value }: { value: string }) => useDebouncedValue(value),
    { initialProps: { value: 'a' } },
  );
  await rerender({ value: 'ab' });
  await act(async () => jest.advanceTimersByTime(200));
  await rerender({ value: 'abc' });
  await act(async () => jest.advanceTimersByTime(200));
  expect(result.current).toBe('a');
  await act(async () => jest.advanceTimersByTime(50));
  expect(result.current).toBe('abc');
});
