import { DEMO_USER } from '../db/seed';
import { noLatency } from '../latency';
import { createMockServer } from '../server';
import { createTestDatabase } from './createTestDatabase';
import { testCrypto } from './testCrypto';

/** A seeded server whose clock the test moves. Starts on 3 December 2026 at noon, local time. */
export function createTestServer() {
  let now = new Date(2026, 11, 3, 12);
  const db = createTestDatabase();
  const server = createMockServer({ db, clock: () => now, crypto: testCrypto, latency: noLatency });

  const send = (
    method: string,
    path: string,
    { body, token }: { body?: unknown; token?: string } = {},
  ) =>
    server.handle({
      method,
      path,
      body,
      headers: token ? { authorization: `Bearer ${token}` } : {},
    });

  const login = (password = DEMO_USER.password, email = DEMO_USER.email) =>
    send('POST', '/login', { body: { email, password } });

  return {
    server,
    db,
    send,
    login,
    async token(): Promise<string> {
      return ((await login()).body as { token: string }).token;
    },
    setNow(date: Date) {
      now = date;
    },
    advanceSeconds(seconds: number) {
      now = new Date(now.getTime() + seconds * 1000);
    },
  };
}
