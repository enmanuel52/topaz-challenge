import { useTranslation } from 'react-i18next';

import type { Language } from './languages';

/** The language in use, for formatting dates and money. */
export function useLanguage(): Language {
  return useTranslation().i18n.language as Language;
}
