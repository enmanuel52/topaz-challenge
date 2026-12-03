import { z } from 'zod';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { LANGUAGES, type Language } from '@/shared/i18n/languages';
import { CURRENCIES, type Currency } from '@/shared/money';
import { keyValueStorage } from '@/shared/storage/keyValueStorage';

export const THEMES = ['light', 'dark', 'system'] as const;
export type ThemePreference = (typeof THEMES)[number];

export const AUTO_LOCK_MINUTES = [0, 1, 5] as const;
export type AutoLockMinutes = (typeof AUTO_LOCK_MINUTES)[number];

type Preferences = {
  theme: ThemePreference;
  /** null follows the device. */
  language: Language | null;
  currency: Currency;
  autoLockMinutes: AutoLockMinutes;
  isBalanceHidden: boolean;
};

type PreferencesState = Preferences & {
  setTheme: (theme: ThemePreference) => void;
  setLanguage: (language: Language) => void;
  setCurrency: (currency: Currency) => void;
  setAutoLockMinutes: (minutes: AutoLockMinutes) => void;
  toggleBalanceHidden: () => void;
};

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'system',
  language: null,
  currency: 'USD',
  autoLockMinutes: 0,
  isBalanceHidden: false,
};

/** Stored values are validated one by one: a bad or outdated one falls back to its default. */
const storedSchema = z.object({
  theme: z.enum(THEMES).catch(DEFAULT_PREFERENCES.theme),
  language: z.enum(LANGUAGES).nullable().catch(DEFAULT_PREFERENCES.language),
  currency: z.enum(CURRENCIES).catch(DEFAULT_PREFERENCES.currency),
  autoLockMinutes: z.literal(AUTO_LOCK_MINUTES).catch(DEFAULT_PREFERENCES.autoLockMinutes),
  isBalanceHidden: z.boolean().catch(DEFAULT_PREFERENCES.isBalanceHidden),
});

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES,
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      setCurrency: (currency) => set({ currency }),
      setAutoLockMinutes: (autoLockMinutes) => set({ autoLockMinutes }),
      toggleBalanceHidden: () => set((state) => ({ isBalanceHidden: !state.isBalanceHidden })),
    }),
    {
      name: 'preferences',
      storage: createJSONStorage(() => keyValueStorage),
      merge: (stored, current) => {
        const result = storedSchema.safeParse(stored);
        return result.success ? { ...current, ...result.data } : current;
      },
    },
  ),
);
