import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/features/home';

export default function Movements() {
  return <ComingSoon title={useTranslation().t('tabs.movements')} />;
}
