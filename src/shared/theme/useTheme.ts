import { useEffect } from 'react';
import { Uniwind, useCSSVariable, useUniwind } from 'uniwind';

import { usePreferences } from '@/shared/preferences';

/** Applies the theme preference. Call once, at the root. */
export function useApplyTheme() {
  const preference = usePreferences((state) => state.theme);

  useEffect(() => {
    Uniwind.setTheme(preference);
  }, [preference]);
}

export function useColorScheme(): 'light' | 'dark' {
  return useUniwind().theme === 'dark' ? 'dark' : 'light';
}

const TOKENS = {
  bg: '--color-bg',
  surface: '--color-surface',
  text: '--color-text',
  textSecondary: '--color-text-2',
  accent: '--color-accent',
  onAccent: '--color-on-accent',
  soft: '--color-soft',
  onSoft: '--color-on-soft',
  outline: '--color-outline',
  dim: '--color-dim',
  danger: '--color-danger',
  scheduled: '--color-scheduled',
  heroText: '--color-hero-text',
  heroAccent: '--color-hero-accent',
  heroTextSecondary: '--color-hero-text-2',
  onHeroAccent: '--color-on-hero-accent',
} as const;

export type ColorToken = keyof typeof TOKENS;

/** A token as a value, for native controls that take no className. */
export function useColor(token: ColorToken): string {
  return String(useCSSVariable(TOKENS[token]));
}
