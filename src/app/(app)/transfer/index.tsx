import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/features/home';
import { Button } from '@/shared/ui';

export default function Transfer() {
  const { t } = useTranslation(['home', 'common']);
  return (
    <ComingSoon title={t('transfer')}>
      <Button variant="plain" label={t('common:actions.close')} onPress={router.back} />
    </ComingSoon>
  );
}
