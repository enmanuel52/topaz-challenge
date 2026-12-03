import { create } from 'zustand';

import type { EndReason } from '@/shared/api';

import type { User } from './user';

type SessionState = {
  user: User | null;
  /** Why the last session ended, so that login can explain it. */
  endReason: EndReason | null;
  /** The session goes on, hidden until the user proves who they are. */
  isLocked: boolean;
  /** There is one in the vault that biometrics can open. */
  hasStoredSession: boolean;
  /** The user chose to log in instead of unlocking. */
  prefersPassword: boolean;
};

export const SIGNED_OUT: SessionState = {
  user: null,
  endReason: null,
  isLocked: false,
  hasStoredSession: false,
  prefersPassword: false,
};

/** Who is signed in, for the screens. In memory only; the token is in the API's session. */
export const useSessionStore = create<SessionState>()(() => SIGNED_OUT);
