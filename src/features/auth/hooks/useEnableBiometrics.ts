import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useApi } from '@/shared/api';

import { authenticate, type BiometricResult } from '../model/biometrics';
import { useSessionStore } from '../model/sessionStore';
import { enableBiometrics } from '../model/storedSession';

/** Stores the session for biometric unlock, after checking that it works for this user. */
export function useEnableBiometrics() {
  const { session } = useApi();
  const { t } = useTranslation(['biometrics', 'common']);

  return useCallback(async (): Promise<BiometricResult> => {
    const { user } = useSessionStore.getState();
    const token = session.token();
    const epoch = session.epoch();
    if (!user || !token) return 'failed';

    const result = await authenticate({
      message: t('enablePrompt'),
      cancelLabel: t('common:actions.cancel'),
    });
    if (result !== 'success') return result;
    // It ended while the user was being asked.
    if (session.epoch() !== epoch) return 'cancelled';
    try {
      await enableBiometrics({ token, user });
      return 'success';
    } catch {
      return 'failed';
    }
  }, [session, t]);
}
