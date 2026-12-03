import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/features/home';

export default function Home() {
  return <ComingSoon title={useTranslation().t('tabs.home')} />;
}
