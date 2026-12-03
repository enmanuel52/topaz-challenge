import '@testing-library/react-native';

// MMKV has an in-memory fallback for Jest, but first imports Nitro, which needs a native binary.
jest.mock('react-native-nitro-modules', () => ({ NitroModules: {} }));

// Metro compiles Uniwind's CSS, so Jest has no styles to resolve.
jest.mock('uniwind', () => ({
  Uniwind: { setTheme: jest.fn() },
  useUniwind: () => ({ theme: 'light' }),
  useCSSVariable: () => '#000000',
}));
