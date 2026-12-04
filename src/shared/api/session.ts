/** `locked` is the automatic lock without biometrics: only the password opens it again. */
export type EndReason = 'logout' | 'unauthorized' | 'locked';

type EndListener = (reason: EndReason) => void;

/** The token requests carry, in memory. Each start or end begins a new epoch. */
export type Session = {
  token: () => string | null;
  epoch: () => number;
  start: (token: string) => void;
  /** Does nothing without a session, so that two failed requests end it once. */
  end: (reason: EndReason) => void;
  onEnd: (listener: EndListener) => () => void;
};

export function createSession(): Session {
  let token: string | null = null;
  let epoch = 0;
  const listeners = new Set<EndListener>();

  return {
    token: () => token,
    epoch: () => epoch,
    start(newToken) {
      token = newToken;
      epoch += 1;
    },
    end(reason) {
      if (token === null) return;
      token = null;
      epoch += 1;
      for (const listener of [...listeners]) listener(reason);
    },
    onEnd(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
