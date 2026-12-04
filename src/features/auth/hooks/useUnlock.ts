import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useApi, type Session } from '@/shared/api';

import { authenticate, type BiometricResult } from '../model/biometrics';
import { useSessionStore } from '../model/sessionStore';
import { discardStoredSession } from '../model/storedSession';
import { vault } from '../model/vault';

export type UnlockResult = BiometricResult | 'no_session';

/** The system shows one prompt at a time, and several buttons can ask for it. */
let underway: Promise<UnlockResult> | null = null;

/** Opens the locked or the stored session once the user proves who they are. */
export function useUnlock() {
  const { session } = useApi();
  const { t } = useTranslation(['biometrics', 'common']);

  return useCallback((): Promise<UnlockResult> => {
    const unlock = async () => {
      const result = await authenticate({
        message: t('unlockApp'),
        cancelLabel: t('common:actions.cancel'),
      });
      return result === 'success' ? open(session) : result;
    };
    underway ??= unlock().finally(() => {
      underway = null;
    });
    return underway;
  }, [session, t]);
}

function open(session: Session): UnlockResult {
  // Locked while in use: the session never ended.
  if (useSessionStore.getState().user) {
    useSessionStore.setState({ isLocked: false });
    return 'success';
  }
  const { hasStoredSession } = useSessionStore.getState();
  const stored = hasStoredSession ? vault.read() : null;
  if (!stored) {
    discardStoredSession();
    return 'no_session';
  }
  session.start(stored.token);
  useSessionStore.setState({
    user: stored.user,
    endReason: null,
    isLocked: false,
    prefersPassword: false,
  });
  return 'success';
}
