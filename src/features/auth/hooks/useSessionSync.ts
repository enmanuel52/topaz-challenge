import { useEffect } from 'react';

import { disableBiometrics, discardStoredSession, useSessionStore } from '@/entities/session';
import { useApi } from '@/shared/api';

/** Signs the user out of the screens when the API session ends. Call once, at the root. */
export function useSessionSync() {
  const { session } = useApi();

  useEffect(
    () =>
      session.onEnd((endReason) => {
        useSessionStore.setState({ user: null, endReason, isLocked: false });
        if (endReason === 'logout') disableBiometrics();
        // A rejected token would be rejected again at every unlock.
        if (endReason === 'unauthorized') discardStoredSession();
      }),
    [session],
  );
}
