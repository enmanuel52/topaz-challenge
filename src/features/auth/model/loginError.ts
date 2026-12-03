import { isApiError } from '@/shared/api';

export type LoginError =
  { kind: 'credentials' | 'network' | 'unexpected' } | { kind: 'blocked'; seconds: number };

const DEFAULT_BLOCK_SECONDS = 30;

/** What to tell the user, or null when there is nobody to tell. */
export function toLoginError(error: unknown): LoginError | null {
  if (!isApiError(error)) return { kind: 'unexpected' };
  if (error.kind === 'cancelled') return null;
  if (error.kind === 'network' || error.kind === 'timeout') return { kind: 'network' };
  if (error.status === 401) return { kind: 'credentials' };
  if (error.status === 429) {
    return { kind: 'blocked', seconds: error.retryAfterSeconds ?? DEFAULT_BLOCK_SECONDS };
  }
  return { kind: 'unexpected' };
}
