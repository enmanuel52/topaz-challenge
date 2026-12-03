import '@testing-library/react-native';

// MMKV has an in-memory fallback for Jest, but first imports Nitro, which needs a native binary.
jest.mock('react-native-nitro-modules', () => ({ NitroModules: {} }));
