import enAuth from './locales/en/auth.json';
import enBalance from './locales/en/balance.json';
import enBiometrics from './locales/en/biometrics.json';
import enCommon from './locales/en/common.json';
import enHome from './locales/en/home.json';
import enMovements from './locales/en/movements.json';
import enSettings from './locales/en/settings.json';
import enTransfers from './locales/en/transfers.json';
import esAuth from './locales/es/auth.json';
import esBalance from './locales/es/balance.json';
import esBiometrics from './locales/es/biometrics.json';
import esCommon from './locales/es/common.json';
import esHome from './locales/es/home.json';
import esMovements from './locales/es/movements.json';
import esSettings from './locales/es/settings.json';
import esTransfers from './locales/es/transfers.json';
import ptAuth from './locales/pt-BR/auth.json';
import ptBalance from './locales/pt-BR/balance.json';
import ptBiometrics from './locales/pt-BR/biometrics.json';
import ptCommon from './locales/pt-BR/common.json';
import ptHome from './locales/pt-BR/home.json';
import ptMovements from './locales/pt-BR/movements.json';
import ptSettings from './locales/pt-BR/settings.json';
import ptTransfers from './locales/pt-BR/transfers.json';
import type { Language } from './languages';

/** One JSON per language and feature. Spanish is the reference for the typed keys. */
export const resources = {
  es: {
    auth: esAuth,
    balance: esBalance,
    biometrics: esBiometrics,
    common: esCommon,
    home: esHome,
    movements: esMovements,
    settings: esSettings,
    transfers: esTransfers,
  },
  'pt-BR': {
    auth: ptAuth,
    balance: ptBalance,
    biometrics: ptBiometrics,
    common: ptCommon,
    home: ptHome,
    movements: ptMovements,
    settings: ptSettings,
    transfers: ptTransfers,
  },
  en: {
    auth: enAuth,
    balance: enBalance,
    biometrics: enBiometrics,
    common: enCommon,
    home: enHome,
    movements: enMovements,
    settings: enSettings,
    transfers: enTransfers,
  },
} satisfies Record<Language, unknown>;

export type Resources = (typeof resources)['es'];
