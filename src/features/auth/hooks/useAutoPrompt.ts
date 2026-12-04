import { useEffect, useEffectEvent, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

/**
 * Asks once when the app is in front, and once more each time it returns from the background.
 * Not from `inactive`: the prompt itself causes it, so a cancelled one would reappear forever.
 */
export function useAutoPrompt(isReady: boolean, prompt: () => void) {
  const wasAsked = useRef(false);

  const ask = useEffectEvent((state: AppStateStatus) => {
    if (state === 'background') wasAsked.current = false;
    if (state !== 'active' || !isReady || wasAsked.current) return;
    wasAsked.current = true;
    prompt();
  });

  useEffect(() => {
    if (isReady) ask(AppState.currentState as AppStateStatus);
  }, [isReady]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => ask(state));
    return () => subscription.remove();
  }, []);
}
