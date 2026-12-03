import enCommon from './locales/en/common.json';
import esCommon from './locales/es/common.json';
import ptCommon from './locales/pt-BR/common.json';
import type { Language } from './languages';

/** One JSON per language and feature. Spanish is the reference for the typed keys. */
export const resources = {
  es: { common: esCommon },
  'pt-BR': { common: ptCommon },
  en: { common: enCommon },
} satisfies Record<Language, unknown>;

export type Resources = (typeof resources)['es'];
