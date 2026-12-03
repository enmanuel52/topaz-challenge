import { useTranslation } from 'react-i18next';

import { useSignOut } from '@/features/auth';
import { ComingSoon } from '@/features/home';
import { Button } from '@/shared/ui';

export default function Settings() {
  const { t } = useTranslation(['common', 'auth']);
  return (
    <ComingSoon title={t('tabs.settings')}>
      <Button variant="plain" label={t('auth:signOut')} onPress={useSignOut()} />
    </ComingSoon>
  );
}
