import { sessions } from '../db/schema';
import { DEMO_USER } from '../db/seed';
import { createTestServer } from '../test/createTestServer';

const UNAUTHORIZED = {
  status: 401,
  body: { status: 'error', code: 'invalid_credentials' },
};

describe('POST /login', () => {
  it('answers with a token and the user', async () => {
    const { login } = createTestServer();
    const response = await login();
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      token: expect.stringMatching(/^[0-9a-f]{64}$/),
      user: { id: 1, name: DEMO_USER.name, email: DEMO_USER.email },
    });
  });

  it('ignores case and spaces around the email', async () => {
    const { login } = createTestServer();
    expect((await login(DEMO_USER.password, '  Usuario@BancoXYZ.com ')).status).toBe(200);
  });

  it('gives each login its own token and stores only its hash', async () => {
    const { token, db } = createTestServer();
    const [one, two] = [await token(), await token()];
    expect(one).not.toBe(two);
    const stored = JSON.stringify(db.select().from(sessions).all());
    expect(stored).not.toContain(one);
    expect(stored).not.toContain(two);
  });

  it('answers the same to a wrong password and an unknown email', async () => {
    const { login } = createTestServer();
    expect(await login('wrong')).toMatchObject(UNAUTHORIZED);
    expect(await login(DEMO_USER.password, 'nobody@bancoxyz.com')).toMatchObject(UNAUTHORIZED);
  });

  it.each([undefined, null, 'text', {}, { email: 'a@b.co' }, { email: 1, password: 2 }])(
    'rejects the body %j',
    async (body) => {
      const { send } = createTestServer();
      expect((await send('POST', '/login', { body })).status).toBe(400);
    },
  );
});

describe('login throttle', () => {
  async function fail(server: ReturnType<typeof createTestServer>, times: number, email?: string) {
    const statuses = [];
    for (let i = 0; i < times; i++) statuses.push((await server.login('wrong', email)).status);
    return statuses;
  }

  it('blocks after five failures, even the right password', async () => {
    const server = createTestServer();
    expect(await fail(server, 6)).toEqual([401, 401, 401, 401, 401, 429]);
    expect(await server.login()).toMatchObject({ status: 429, headers: { 'retry-after': '30' } });
  });

  it('counts down and then starts over', async () => {
    const server = createTestServer();
    await fail(server, 5);
    server.advanceSeconds(29.5);
    expect((await server.login()).headers).toEqual({ 'retry-after': '1' });
    server.advanceSeconds(0.5);
    expect(await fail(server, 4)).toEqual([401, 401, 401, 401]);
    expect((await server.login()).status).toBe(200);
  });

  it('forgets failures after a success', async () => {
    const server = createTestServer();
    await fail(server, 4);
    await server.login();
    expect(await fail(server, 4)).toEqual([401, 401, 401, 401]);
  });

  it('blocks unknown emails too, and each email on its own', async () => {
    const server = createTestServer();
    expect((await fail(server, 6, 'nobody@bancoxyz.com')).at(-1)).toBe(429);
    expect((await server.login()).status).toBe(200);
  });

  it('cannot be dodged with parallel attempts', async () => {
    const server = createTestServer();
    const responses = await Promise.all(Array.from({ length: 12 }, () => server.login('wrong')));
    const statuses = responses.map((response) => response.status).sort();
    expect(statuses.filter((status) => status === 401)).toHaveLength(5);
    expect(statuses.filter((status) => status === 429)).toHaveLength(7);
  });
});

it('answers 404 to anything else', async () => {
  const { send } = createTestServer();
  expect((await send('GET', '/login')).status).toBe(404);
  expect((await send('GET', '/nothing')).status).toBe(404);
});
