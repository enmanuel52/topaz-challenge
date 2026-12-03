import { useEffect } from 'react';
import { AppState, Keyboard } from 'react-native';

import { useApi, type Session } from '@/shared/api';
import { usePreferences } from '@/shared/preferences';

import { mustLock } from '../model/autoLock';
import { useSessionStore } from '../model/sessionStore';

/**
 * Locks after a time in the background. Not in `inactive`, which the Face ID prompt and the app
 * switcher cause. Call once, at the root and before `useFocusRefetch`.
 */
export function useAutoLock() {
  const { session } = useApi();

  useEffect(() => {
    let leftAt: number | null = null;

    const subscription = AppState.addEventListener('change', (state) => {
      const { autoLockMinutes } = usePreferences.getState();
      if (state === 'background') {
        leftAt ??= Date.now();
        // At once, so that the account is covered before it can be seen again.
        if (autoLockMinutes === 0) lock(session);
      }
      if (state === 'active' && leftAt !== null) {
        if (mustLock(leftAt, Date.now(), autoLockMinutes)) lock(session);
        leftAt = null;
      }
    });
    return () => subscription.remove();
  }, [session]);
}

/** Without a session that biometrics can open, it ends: only the password opens another. */
function lock(session: Session) {
  const { user, hasStoredSession, isLocked } = useSessionStore.getState();
  if (!user || isLocked) return;
  Keyboard.dismiss();
  if (hasStoredSession) useSessionStore.setState({ isLocked: true });
  else session.end('locked');
}
