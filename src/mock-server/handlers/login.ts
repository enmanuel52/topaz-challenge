import { eq } from 'drizzle-orm';
import { z } from 'zod';

import type { ServerContext } from '../context';
import { hashPassword, randomHex } from '../crypto';
import { sessions, users } from '../db/schema';
import { errorResponse, type MockRequest, type MockResponse } from '../http';
import { assertNotBlocked, clearFailures, recordFailure } from '../throttle';

const bodySchema = z.object({
  email: z.string().trim().toLowerCase().min(1),
  password: z.string().min(1),
});

/** An unknown email and a wrong password get the same answer, after the same work. */
export async function login(context: ServerContext, request: MockRequest): Promise<MockResponse> {
  const { db, crypto } = context;
  const body = bodySchema.safeParse(request.body);
  if (!body.success) return errorResponse(400, 'invalid_data');
  const { email, password } = body.data;

  assertNotBlocked(context, email);

  const user = db.select().from(users).where(eq(users.email, email)).get();
  const hash = await hashPassword(crypto, password, user?.passwordSalt ?? randomHex(crypto, 16));

  // Parallel attempts may have blocked the email while this one was hashing.
  assertNotBlocked(context, email);

  if (!user || hash !== user.passwordHash) {
    recordFailure(context, email);
    return errorResponse(401, 'invalid_credentials');
  }

  clearFailures(context, email);
  const token = randomHex(crypto, 32);
  const tokenHash = await crypto.sha256(token);
  db.insert(sessions).values({ tokenHash, userId: user.id }).run();

  return {
    status: 200,
    body: { token, user: { id: user.id, name: user.name, email: user.email } },
  };
}
