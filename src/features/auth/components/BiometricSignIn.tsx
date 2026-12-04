import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button, FormMessage } from '@/shared/ui';

import { useBiometrics } from '../hooks/useBiometrics';
import { useUnlock, type UnlockResult } from '../hooks/useUnlock';
import { iconOf } from '../model/biometrics';
import { useSessionStore } from '../model/sessionStore';

/** Login's other way in, while there is a session that biometrics can open. */
export function BiometricSignIn({ disabled }: { disabled: boolean }) {
  const { t } = useTranslation('biometrics');
  const method = useBiometrics();
  const unlock = useUnlock();
  const [result, setResult] = useState<UnlockResult | null>(null);
  const hasStoredSession = useSessionStore((state) => state.hasStoredSession);

  const message =
    result && result !== 'success' && result !== 'cancelled' ? t(`errors.${result}`) : undefined;
  const canUnlock = method && hasStoredSession;
  if (!canUnlock && !message) return null;

  return (
    <View className="gap-2">
      {canUnlock ? (
        <Button
          variant="secondary"
          icon={iconOf(method)}
          label={t(`signIn.${method}`)}
          disabled={disabled}
          onPress={async () => {
            setResult(null);
            setResult(await unlock());
          }}
        />
      ) : null}
      <FormMessage message={message} />
    </View>
  );
}
