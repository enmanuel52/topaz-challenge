import { useEffect } from 'react';

import { useApi } from '@/shared/api';

import { useSessionStore } from '../model/sessionStore';

/** Signs the user out of the screens when the API session ends. Call once, at the root. */
export function useSessionSync() {
  const { session } = useApi();

  useEffect(
    () => session.onEnd((endReason) => useSessionStore.setState({ user: null, endReason })),
    [session],
  );
}
