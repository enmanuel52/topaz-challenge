import { AppState, type AppStateStatus } from 'react-native';

type Listener = (state: AppStateStatus) => void;

/** Puts the app in front, and returns how to move it. Undone by `jest.restoreAllMocks`. */
export function mockAppState() {
  const listeners = new Set<Listener>();
  AppState.currentState = 'active';
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    listeners.add(listener as Listener);
    return { remove: () => listeners.delete(listener as Listener) };
  });
  return {
    listeners,
    change(state: AppStateStatus) {
      AppState.currentState = state;
      listeners.forEach((listener) => listener(state));
    },
  };
}
