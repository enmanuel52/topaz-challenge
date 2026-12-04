import { useSessionStore } from '../model/sessionStore';
import { UnlockView } from './UnlockView';

/** The first screen of a launch with a stored session. */
export function UnlockScreen() {
  return <UnlockView onUsePassword={() => useSessionStore.setState({ prefersPassword: true })} />;
}
