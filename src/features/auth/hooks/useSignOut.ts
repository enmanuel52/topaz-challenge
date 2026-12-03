import { useCallback } from 'react';

import { useApi } from '@/shared/api';

export function useSignOut() {
  const { session } = useApi();
  return useCallback(() => session.end('logout'), [session]);
}
