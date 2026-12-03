import { useCallback } from 'react';
import { z } from 'zod';

import { useApi } from '@/shared/api';

import type { Credentials } from '../model/credentials';
import { useBiometricStore } from '../model/biometricStore';
import { useSessionStore } from '../model/sessionStore';
import { disableBiometrics, enableBiometrics } from '../model/storedSession';
import { userSchema } from '../model/user';

const responseSchema = z.object({ token: z.string().min(1), user: userSchema });

/** Not a TanStack mutation: its cache would keep the password. */
export function useSignIn() {
  const { http, session } = useApi();

  return useCallback(
    async (credentials: Credentials) => {
      const { token, user } = await http.request({
        method: 'POST',
        path: '/login',
        body: credentials,
        schema: responseSchema,
        authenticated: false,
      });
      const current = useSessionStore.getState().user;
      if (current && current.id !== user.id) {
        // Someone else, over a locked session. Their screens must be gone before the new ones.
        session.end('logout');
        await nextRender();
      }

      const { enabledFor } = useBiometricStore.getState();
      if (enabledFor !== null && enabledFor !== user.id) disableBiometrics();

      session.start(token);
      useSessionStore.setState({
        user,
        endReason: null,
        isLocked: false,
        prefersPassword: false,
      });
      // Biometrics open the new token from now on. If it cannot be stored, the old one is useless.
      if (enabledFor === user.id) {
        await enableBiometrics({ token, user }).catch(disableBiometrics);
      }
    },
    [http, session],
  );
}

const nextRender = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
