import { eq } from 'drizzle-orm';

import { transfers, users } from '../db/schema';
import { createTestServer } from '../test/createTestServer';

type Item = {
  id: number;
  value: number;
  date: string;
  currency: string;
  payeer: { document: string; name: string };
};

describe.each(['/balance', '/transferlist'])('GET %s', (path) => {
  it('needs a valid token', async () => {
    const { send } = createTestServer();
    expect(await send('GET', path)).toMatchObject({ status: 401 });
    expect(await send('GET', path, { token: 'made-up' })).toMatchObject({ status: 401 });
  });

  it('keeps accepting a token, which never expires', async () => {
    const server = createTestServer();
    const token = await server.token();
    server.advanceSeconds(365 * 24 * 3600);
    expect((await server.send('GET', path, { token })).status).toBe(200);
  });
});

it('GET /balance answers with the account in dollars', async () => {
  const { send, token } = createTestServer();
  const response = await send('GET', '/balance', { token: await token() });
  expect(response.body).toEqual({ currency: 'USD', accountBalance: 12480.5 });
});

describe('GET /transferlist', () => {
  async function list(server = createTestServer()) {
    const response = await server.send('GET', '/transferlist', { token: await server.token() });
    return response.body as Item[];
  }

  it('answers with the documented items plus an id', async () => {
    expect((await list()).find((item) => item.date === '2026-12-03')).toEqual({
      id: expect.any(Number),
      value: 350,
      date: '2026-12-03',
      currency: 'USD',
      payeer: { document: '41841563803', name: 'María González' },
    });
  });

  it('has every transfer, newest day first, with unique ids', async () => {
    const items = await list();
    expect(items).toHaveLength(60);
    expect(items[0]?.date).toBe('2026-12-23');
    const dates = items.map((item) => item.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(new Set(items.map((item) => item.id)).size).toBe(60);
  });

  it('leaves out transfers that were not executed and those of other users', async () => {
    const server = createTestServer();
    await server.login();
    const other = server.db
      .insert(users)
      .values({ name: 'B', email: 'b@x.co', passwordSalt: '', passwordHash: '', balanceCents: 0 })
      .returning()
      .get();
    server.db.update(transfers).set({ status: 'not_executed' }).where(eq(transfers.id, 1)).run();
    server.db.update(transfers).set({ userId: other.id }).where(eq(transfers.id, 2)).run();
    const ids = (await list(server)).map((item) => item.id);
    expect(ids).toHaveLength(58);
    expect(ids).not.toContain(1);
    expect(ids).not.toContain(2);
  });
});
