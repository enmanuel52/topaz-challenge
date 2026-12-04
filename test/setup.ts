import '@testing-library/react-native';
import '@shopify/flash-list/jestSetup';

import { Dimensions } from 'react-native';

// MMKV has an in-memory fallback for Jest, but first imports Nitro, which needs a native binary.
jest.mock('react-native-nitro-modules', () => ({ NitroModules: {} }));

// Metro compiles Uniwind's CSS, so Jest has no styles to resolve.
jest.mock('uniwind', () => ({
  Uniwind: { setTheme: jest.fn() },
  useUniwind: () => ({ theme: 'light' }),
  useCSSVariable: () => '#000000',
}));

// The same mock server, on in-memory SQLite instead of the device's.
jest.mock('@/mock-server/device', () => {
  const { createTestServer } = jest.requireActual('../src/mock-server/test/createTestServer');
  return { createDeviceServer: () => createTestServer().server };
});

// The Keychain, in memory.
jest.mock('expo-secure-store', () => {
  const items = new Map<string, string>();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'whenUnlockedThisDeviceOnly',
    getItem: jest.fn((key: string) => items.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => void items.set(key, value)),
    deleteItemAsync: jest.fn(async (key: string) => void items.delete(key)),
  };
});

// A device without biometrics, unless a test says otherwise.
jest.mock('expo-local-authentication', () => ({
  SecurityLevel: { NONE: 0, SECRET: 1, BIOMETRIC_WEAK: 2, BIOMETRIC_STRONG: 3 },
  AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
  getEnrolledLevelAsync: jest.fn(async () => 0),
  supportedAuthenticationTypesAsync: jest.fn(async () => [2]),
  authenticateAsync: jest.fn(async () => ({ success: false, error: 'not_available' })),
}));

// React Native's own mock doubles the text size, which would test the layouts for large text.
Dimensions.set({ window: { width: 390, height: 844, scale: 2, fontScale: 1 } });
