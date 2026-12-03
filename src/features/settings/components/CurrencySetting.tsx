import { useTranslation } from 'react-i18next';

import { CURRENCIES } from '@/shared/money';
import { usePreferences } from '@/shared/preferences';

import { ChoiceSetting } from './ChoiceSetting';

/** The currency amounts are shown in. The account stays in dollars. */
export function CurrencySetting() {
  const { t } = useTranslation(['settings', 'common']);
  const options = CURRENCIES.map((value) => ({
    value,
    label: `${t(`common:currency.${value}`)} (${value})`,
  }));
  return (
    <ChoiceSetting
      title={t('currency')}
      options={options}
      value={usePreferences((state) => state.currency)}
      onChange={usePreferences((state) => state.setCurrency)}
    />
  );
}
