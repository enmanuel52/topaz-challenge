import { transfers, users } from '../db/schema';
import { PAYEES } from '../db/seed';
import { FAULT_EMAILS, FAULT_VALUES, MockNetworkError } from '../faults';
import { networkLatency } from '../latency';
import { createTestServer } from '../test/createTestServer';

async function setUp() {
  const server = createTestServer();
  const token = await server.token();
  return {
    ...server,
    read: (path: string) => server.send('GET', path, { token }),
    transfer: (value: number) =>
      server.send('POST', '/transfer', {
        token,
        body: {
          value,
          currency: 'USD',
          payeerDocument: PAYEES.joana.document,
          transferDate: '2026-12-03',
        },
      }),
    state: () => [
      server.db.select().from(users).get()?.balanceCents,
      server.db.select().from(transfers).all().length,
    ],
  };
}

describe('login', () => {
  it('fails on purpose for the documented emails', async () => {
    const { login } = createTestServer();
    expect((await login('x', FAULT_EMAILS.error)).status).toBe(500);
    await expect(login('x', FAULT_EMAILS.offline)).rejects.toThrow(MockNetworkError);
  });
});

describe('transfer', () => {
  it.each([
    [FAULT_VALUES.error, 500],
    [FAULT_VALUES.unauthorized, 401],
    [FAULT_VALUES.outage, 500],
  ])('of %d answers %i and sends nothing', async (value, status) => {
    const { transfer, state } = await setUp();
    expect((await transfer(value)).status).toBe(status);
    expect(state()).toEqual([1_248_050, 60]);
  });

  it('is not processed when the connection fails first', async () => {
    const { transfer, state } = await setUp();
    await expect(transfer(FAULT_VALUES.offline)).rejects.toThrow(MockNetworkError);
    expect(state()).toEqual([1_248_050, 60]);
  });

  it('is processed once when only the answer is lost', async () => {
    const { transfer, state } = await setUp();
    await expect(transfer(FAULT_VALUES.lostResponse)).rejects.toThrow(MockNetworkError);
    expect(state()).toEqual([1_248_050 - 151_515, 61]);
  });

  it('can start an outage of 15 seconds for the balance and the list', async () => {
    const { transfer, read, advanceSeconds } = await setUp();
    await transfer(FAULT_VALUES.outage);
    advanceSeconds(14);
    expect((await read('/balance')).status).toBe(500);
    expect((await read('/transferlist')).status).toBe(500);
    advanceSeconds(1);
    expect((await read('/balance')).status).toBe(200);
  });
});

it('waits between 300 and 800 ms on the device', async () => {
  jest.useFakeTimers();
  const timeout = jest.spyOn(global, 'setTimeout');
  const waits = Array.from({ length: 20 }, () => networkLatency());
  for (const [, ms] of timeout.mock.calls) {
    expect(ms).toBeGreaterThanOrEqual(300);
    expect(ms).toBeLessThanOrEqual(800);
  }
  jest.runAllTimers();
  await expect(Promise.all(waits)).resolves.toHaveLength(20);
  jest.useRealTimers();
});
