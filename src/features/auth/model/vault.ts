import * as SecureStore from 'expo-secure-store';
import { z } from 'zod';

import { userSchema } from './user';

const KEY = 'session';
/** Readable only while the device is unlocked, and never restored on another one. */
const OPTIONS = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

const schema = z.object({ token: z.string().min(1), user: userSchema });

export type StoredSession = z.infer<typeof schema>;

/** One change at a time, so that a late deletion cannot remove a newer session. */
let queue: Promise<unknown> = Promise.resolve();

function enqueue(change: () => Promise<void>): Promise<void> {
  const result = queue.then(change);
  queue = result.catch(() => undefined);
  return result;
}

/** The session kept in the Keychain or the Android Keystore, for biometric unlock only. */
export const vault = {
  /** Null when there is none or it cannot be read. */
  read(): StoredSession | null {
    try {
      const stored = SecureStore.getItem(KEY, OPTIONS);
      return stored ? schema.parse(JSON.parse(stored)) : null;
    } catch {
      return null;
    }
  },
  save: (session: StoredSession) =>
    enqueue(() => SecureStore.setItemAsync(KEY, JSON.stringify(session), OPTIONS)),
  clear: () => enqueue(() => SecureStore.deleteItemAsync(KEY, OPTIONS)),
};
