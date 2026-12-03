import { useEffect } from 'react';

import { useApi } from '@/shared/api';

import { useFilterStore } from '../model/filterStore';

/** Forgets the filters when the session ends. Call once, at the root. */
export function useFilterReset() {
  const { session } = useApi();
  useEffect(() => session.onEnd(() => useFilterStore.getState().reset()), [session]);
}
