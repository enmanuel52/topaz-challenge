import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

/** Preferences only. MMKV is not encrypted here, so nothing sensitive may be stored in it. */
const mmkv = createMMKV({ id: 'preferences' });

export const keyValueStorage: StateStorage = {
  getItem: (key) => mmkv.getString(key) ?? null,
  setItem: (key, value) => mmkv.set(key, value),
  removeItem: (key) => {
    mmkv.remove(key);
  },
};
