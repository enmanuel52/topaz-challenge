import { useTranslation } from 'react-i18next';

import { useBiometrics } from '@/entities/session';
import { Group } from '@/shared/ui';

import { AutoLockSetting } from './AutoLockSetting';
import { BiometricSetting } from './BiometricSetting';

export function SecuritySettings() {
  const { t } = useTranslation('settings');
  const method = useBiometrics();
  return (
    <Group title={t('security')}>
      {method ? <BiometricSetting method={method} /> : null}
      <AutoLockSetting />
    </Group>
  );
}
