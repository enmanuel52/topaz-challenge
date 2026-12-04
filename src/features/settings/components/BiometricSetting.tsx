import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import {
  disableBiometrics,
  iconOf,
  useEnableBiometrics,
  useSessionStore,
  type BiometricMethod,
  type BiometricResult,
} from '@/entities/session';
import { FormMessage, Switch } from '@/shared/ui';

import { SettingRow } from './SettingRow';

export function BiometricSetting({ method }: { method: BiometricMethod }) {
  const { t } = useTranslation('biometrics');
  const isEnabled = useSessionStore((state) => state.hasStoredSession);
  const enable = useEnableBiometrics();
  const [result, setResult] = useState<BiometricResult | null>(null);
  const [isEnabling, setIsEnabling] = useState(false);

  const change = async (value: boolean) => {
    if (isEnabling) return;
    setResult(null);
    if (!value) return disableBiometrics();
    setIsEnabling(true);
    setResult(await enable());
    setIsEnabling(false);
  };

  const hasFailed = result !== null && result !== 'success' && result !== 'cancelled';
  const label = t(`setting.${method}`);
  return (
    <View>
      <SettingRow
        icon={iconOf(method)}
        tone="accent"
        label={label}
        hint={t('settingHint')}
        separator
      >
        {/* On while asking, so that a cancelled prompt visibly turns it off again. */}
        <Switch
          label={label}
          value={isEnabled || isEnabling}
          onChange={(value) => void change(value)}
        />
      </SettingRow>
      <FormMessage message={hasFailed ? t('enableFailed') : undefined} />
    </View>
  );
}
