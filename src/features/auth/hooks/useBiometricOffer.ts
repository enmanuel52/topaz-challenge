import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { biometricMethod } from '../model/biometrics';
import { useBiometricStore } from '../model/biometricStore';
import { useSessionStore } from '../model/sessionStore';
import { useEnableBiometrics } from './useEnableBiometrics';

/** Offers biometric unlock once, after a login with the password. Call where the app starts. */
export function useBiometricOffer() {
  const { t } = useTranslation('biometrics');
  const enable = useEnableBiometrics();

  const offer = useEffectEvent(async (isCurrent: () => boolean) => {
    const { enabledFor, wasOffered } = useBiometricStore.getState();
    if (enabledFor !== null || wasOffered || !useSessionStore.getState().user) return;
    const method = await biometricMethod();
    if (!method || !isCurrent()) return;

    useBiometricStore.setState({ wasOffered: true });
    Alert.alert(t(`offer.title.${method}`), t('offer.message'), [
      { text: t('offer.decline'), style: 'cancel' },
      {
        text: t('offer.accept'),
        onPress: async () => {
          const result = await enable();
          if (result !== 'success' && result !== 'cancelled') Alert.alert(t('enableFailed'));
        },
      },
    ]);
  });

  useEffect(() => {
    let isMounted = true;
    void offer(() => isMounted);
    return () => {
      isMounted = false;
    };
  }, []);
}
