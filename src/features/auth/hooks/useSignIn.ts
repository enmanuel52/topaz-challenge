import { useCallback } from 'react';
import { z } from 'zod';

import { useApi } from '@/shared/api';

import type { Credentials } from '../model/credentials';
import { useSessionStore } from '../model/sessionStore';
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
      session.start(token);
      useSessionStore.setState({ user, endReason: null });
    },
    [http, session],
  );
}
