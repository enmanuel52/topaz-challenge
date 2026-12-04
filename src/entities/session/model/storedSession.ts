import { useBiometricStore } from './biometricStore';
import { useSessionStore } from './sessionStore';
import { vault, type StoredSession } from './vault';

/**
 * Looks for a session to unlock. Call once, before the first screen. The Keychain outlives the
 * app on iOS and preferences do not: a session without its preference is from an earlier install.
 */
export function restoreSession(): void {
  const { enabledFor } = useBiometricStore.getState();
  const stored = enabledFor === null ? null : vault.read();
  const hasStoredSession = stored !== null && stored.user.id === enabledFor;
  if (!hasStoredSession) vault.clear().catch(() => undefined);
  useSessionStore.setState({ hasStoredSession });
}

/** The session biometrics can open, or null. */
export function readStoredSession(): StoredSession | null {
  return vault.read();
}

/** Counts deletions, so that a save that was under way when one happened enables nothing. */
let discards = 0;

/** Biometric unlock works only once both are stored. */
export async function enableBiometrics(session: StoredSession): Promise<void> {
  const before = discards;
  await vault.save(session);
  if (discards !== before) return;
  useBiometricStore.setState({ enabledFor: session.user.id });
  useSessionStore.setState({ hasStoredSession: true });
}

/** Deletes the token and keeps the choice, to store the next one. */
export function discardStoredSession(): void {
  discards += 1;
  useSessionStore.setState({ hasStoredSession: false, prefersPassword: false });
  vault.clear().catch(() => undefined);
}

export function disableBiometrics(): void {
  useBiometricStore.setState({ enabledFor: null });
  discardStoredSession();
}
