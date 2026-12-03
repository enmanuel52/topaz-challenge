import { eq } from 'drizzle-orm';

import type { ServerContext } from './context';
import { loginAttempts } from './db/schema';
import { errorResponse, HttpError } from './http';

export const MAX_FAILURES = 5;
export const BLOCK_SECONDS = 30;

type Throttled = Pick<ServerContext, 'db' | 'clock'>;

/** Answers 429 while the email is blocked, even to the right password. */
export function assertNotBlocked({ db, clock }: Throttled, email: string): void {
  const attempt = db.select().from(loginAttempts).where(eq(loginAttempts.email, email)).get();
  const remaining = (attempt?.blockedUntil ?? 0) - clock().getTime();
  if (remaining > 0) {
    throw new HttpError(
      errorResponse(429, 'too_many_attempts', {
        'retry-after': String(Math.ceil(remaining / 1000)),
      }),
    );
  }
}

export function recordFailure({ db, clock }: Throttled, email: string): void {
  const previous = db.select().from(loginAttempts).where(eq(loginAttempts.email, email)).get();
  // A block that has ended starts a new count.
  const failures = (previous?.blockedUntil ? 0 : (previous?.failures ?? 0)) + 1;
  const blockedUntil = failures >= MAX_FAILURES ? clock().getTime() + BLOCK_SECONDS * 1000 : null;
  db.insert(loginAttempts)
    .values({ email, failures, blockedUntil })
    .onConflictDoUpdate({ target: loginAttempts.email, set: { failures, blockedUntil } })
    .run();
}

export function clearFailures({ db }: Throttled, email: string): void {
  db.delete(loginAttempts).where(eq(loginAttempts.email, email)).run();
}
