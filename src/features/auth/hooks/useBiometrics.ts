import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { biometricMethod, type BiometricMethod } from '../model/biometrics';

/**
 * How this device can check who the user is, null when it cannot, and undefined until known.
 * Asked again in the foreground: the user may come from changing it in the device's settings.
 */
export function useBiometrics(): BiometricMethod | null | undefined {
  const [method, setMethod] = useState<BiometricMethod | null>();

  useEffect(() => {
    let isMounted = true;
    const refresh = async () => {
      const current = await biometricMethod();
      if (isMounted) setMethod(current);
    };
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  return method;
}
