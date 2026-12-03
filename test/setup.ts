import '@testing-library/react-native';
import '@shopify/flash-list/jestSetup';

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
