import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { usePreferences } from '@/shared/preferences';

import { DEFAULT_LANGUAGE, resolveLanguage, type Language } from './languages';
import { resources } from './resources';

function currentLanguage(preference: Language | null): Language {
  return preference ?? resolveLanguage(getLocales()[0]?.languageCode);
}

export const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources,
  lng: currentLanguage(usePreferences.getState().language),
  fallbackLng: DEFAULT_LANGUAGE,
  defaultNS: 'common',
  initAsync: false,
  interpolation: { escapeValue: false },
});

usePreferences.subscribe((state, previous) => {
  if (state.language !== previous.language) {
    void i18n.changeLanguage(currentLanguage(state.language));
  }
});
