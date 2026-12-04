import { useTranslation } from 'react-i18next';

import { useLanguage, type Language } from '@/shared/i18n';
import { usePreferences } from '@/shared/preferences';

import { ChoiceSetting } from './ChoiceSetting';

/** Each in its own language, to be found by someone who cannot read the current one. */
const OPTIONS: readonly { value: Language; label: string }[] = [
  { value: 'es', label: 'Español' },
  { value: 'pt-BR', label: 'Português (Brasil)' },
  { value: 'en', label: 'English' },
];

export function LanguageSetting() {
  const { t } = useTranslation('settings');
  return (
    <ChoiceSetting
      title={t('language')}
      options={OPTIONS}
      value={useLanguage()}
      onChange={usePreferences((state) => state.setLanguage)}
    />
  );
}
