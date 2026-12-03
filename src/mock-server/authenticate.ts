import { eq } from 'drizzle-orm';

import type { ServerContext } from './context';
import { sessions, users } from './db/schema';
import { errorResponse, HttpError, type MockRequest } from './http';

export type User = typeof users.$inferSelect;

/** The user the token belongs to, or a 401. */
export async function authenticate(
  { db, crypto }: ServerContext,
  request: MockRequest,
): Promise<User> {
  const token = /^Bearer (\S+)$/.exec(request.headers?.authorization ?? '')?.[1];
  if (token) {
    const tokenHash = await crypto.sha256(token);
    const row = db
      .select()
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(eq(sessions.tokenHash, tokenHash))
      .get();
    if (row) return row.users;
  }
  throw new HttpError(errorResponse(401, 'invalid_token'));
}
