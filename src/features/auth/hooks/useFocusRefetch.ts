import { focusManager } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useSessionStore } from '../model/sessionStore';

/** Refreshes stale data when the app is in front and unlocked again. Call once, at the root. */
export function useFocusRefetch() {
  useEffect(() => {
    let isActive = AppState.currentState !== 'background';
    const update = () => focusManager.setFocused(isActive && !useSessionStore.getState().isLocked);

    const subscription = AppState.addEventListener('change', (state) => {
      isActive = state === 'active';
      update();
    });
    const unsubscribe = useSessionStore.subscribe(update);
    return () => {
      subscription.remove();
      unsubscribe();
      focusManager.setFocused(undefined);
    };
  }, []);
}
