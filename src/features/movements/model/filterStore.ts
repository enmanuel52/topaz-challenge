import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import { NO_FILTERS, type Filters } from './filters';

type FilterState = Filters & {
  search: string;
  setSearch: (search: string) => void;
  apply: (filters: Filters) => void;
  clear: (filter: keyof Filters) => void;
  reset: () => void;
};

/** In memory only: filters last as long as the session. */
export const useFilterStore = create<FilterState>()(
  immer((set) => ({
    ...NO_FILTERS,
    search: '',
    setSearch: (search) => set({ search }),
    apply: ({ date, amount }) => set({ date, amount }),
    clear: (filter) =>
      set((state) => {
        state[filter] = null;
      }),
    reset: () => set({ ...NO_FILTERS, search: '' }),
  })),
);
