import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';

import { useTransfers } from '../api/useTransfers';
import { useFilterStore } from '../model/filterStore';
import { filterTransfers } from '../model/filters';

/** The search is applied once typing pauses. */
export function useFilteredTransfers() {
  const query = useTransfers();
  const { search, date, amount } = useFilterStore(
    useShallow((state) => ({ search: state.search, date: state.date, amount: state.amount })),
  );
  const settledSearch = useDebouncedValue(search);
  const { data } = query;

  const transfers = useMemo(
    () => filterTransfers(data ?? [], { date, amount }, settledSearch),
    [data, date, amount, settledSearch],
  );
  const isFiltered = Boolean(date ?? amount) || settledSearch.trim() !== '';

  return { query, transfers, isFiltered };
}
