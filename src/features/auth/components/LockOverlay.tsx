import { useState } from 'react';
import { BackHandler, Modal, Platform, View } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSessionStore } from '../model/sessionStore';
import { LoginScreen } from './LoginScreen';
import { UnlockView } from './UnlockView';

/** Covers everything, modals included, so that what the user was doing is there afterwards. */
export function LockOverlay() {
  const isLocked = useSessionStore((state) => state.isLocked);
  if (!isLocked) return null;

  return Platform.OS === 'ios' ? (
    <FullWindowOverlay unstable_accessibilityContainerViewIsModal>
      <SafeAreaProvider>
        <View className="flex-1 bg-bg" accessibilityViewIsModal>
          <Locked />
        </View>
      </SafeAreaProvider>
    </FullWindowOverlay>
  ) : (
    // Back leaves the app, as it would on the first screen.
    <Modal
      testID="lock"
      statusBarTranslucent
      navigationBarTranslucent
      animationType="none"
      onRequestClose={() => BackHandler.exitApp()}
    >
      <SafeAreaProvider>
        <Locked />
      </SafeAreaProvider>
    </Modal>
  );
}

function Locked() {
  const [prefersPassword, setPrefersPassword] = useState(false);
  return prefersPassword ? (
    <LoginScreen />
  ) : (
    <UnlockView onUsePassword={() => setPrefersPassword(true)} />
  );
}
