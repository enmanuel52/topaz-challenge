import { create } from 'zustand';

import type { EndReason } from '@/shared/api';

import type { User } from './user';

type SessionState = {
  user: User | null;
  /** Why the last session ended, so that login can explain it. */
  endReason: EndReason | null;
};

/** Who is signed in, for the screens. In memory only; the token is in the API's session. */
export const useSessionStore = create<SessionState>()(() => ({ user: null, endReason: null }));
