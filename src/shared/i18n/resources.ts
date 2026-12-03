import enAuth from './locales/en/auth.json';
import enCommon from './locales/en/common.json';
import esAuth from './locales/es/auth.json';
import esCommon from './locales/es/common.json';
import ptAuth from './locales/pt-BR/auth.json';
import ptCommon from './locales/pt-BR/common.json';
import type { Language } from './languages';

/** One JSON per language and feature. Spanish is the reference for the typed keys. */
export const resources = {
  es: { common: esCommon, auth: esAuth },
  'pt-BR': { common: ptCommon, auth: ptAuth },
  en: { common: enCommon, auth: enAuth },
} satisfies Record<Language, unknown>;

export type Resources = (typeof resources)['es'];
