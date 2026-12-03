import { eq } from 'drizzle-orm';

import { transfers, users } from '../db/schema';
import { PAYEES } from '../db/seed';
import { createTestServer } from '../test/createTestServer';

async function setUp() {
  const server = createTestServer();
  const token = await server.token();
  // The seeded scheduled transfers would also be due.
  server.db.delete(transfers).where(eq(transfers.status, 'scheduled')).run();
  return {
    ...server,
    schedule: (value: number, transferDate: string, currency = 'USD') =>
      server.send('POST', '/transfer', {
        token,
        body: { value, currency, payeerDocument: PAYEES.joana.document, transferDate },
      }),
    setBalance: (balanceCents: number) => server.db.update(users).set({ balanceCents }).run(),
    async balance() {
      const { body } = await server.send('GET', '/balance', { token });
      return (body as { accountBalance: number }).accountBalance;
    },
    async listedAmounts() {
      const { body } = await server.send('GET', '/transferlist', { token });
      return (body as { value: number; date: string }[])
        .filter((item) => item.date > '2026-12-03')
        .map((item) => item.value);
    },
  };
}

it('debits on the due date, not before', async () => {
  const { schedule, balance, setNow } = await setUp();
  await schedule(1000, '2026-12-15');
  setNow(new Date(2026, 11, 14, 23, 59));
  expect(await balance()).toBe(12480.5);
  setNow(new Date(2026, 11, 15, 0, 0));
  expect(await balance()).toBe(11480.5);
});

it('debits only once', async () => {
  const { schedule, balance, setNow } = await setUp();
  await schedule(1000, '2026-12-15');
  setNow(new Date(2026, 11, 20));
  expect([await balance(), await balance()]).toEqual([11480.5, 11480.5]);
});

it('catches up after a long time away', async () => {
  const { schedule, balance, listedAmounts, setNow } = await setUp();
  await schedule(1000, '2026-12-15');
  await schedule(500, '2027-03-01');
  setNow(new Date(2027, 5, 1));
  expect(await balance()).toBe(10980.5);
  expect(await listedAmounts()).toEqual([500, 1000]);
});

it('does not execute what the balance cannot cover, and takes it off the list', async () => {
  const { schedule, balance, listedAmounts, setNow, db } = await setUp();
  await schedule(20_000, '2026-12-15');
  expect(await listedAmounts()).toEqual([20_000]);
  setNow(new Date(2026, 11, 15));
  expect(await balance()).toBe(12480.5);
  expect(await listedAmounts()).toEqual([]);
  const kept = db.select().from(transfers).where(eq(transfers.status, 'not_executed')).all();
  expect(kept).toHaveLength(1);
});

it('settles the earliest first, then in order of creation', async () => {
  const { schedule, setBalance, balance, listedAmounts, setNow } = await setUp();
  await schedule(60, '2026-12-16');
  await schedule(70, '2026-12-15');
  await schedule(20, '2026-12-16');
  await schedule(15, '2026-12-16');
  setBalance(10_000);
  setNow(new Date(2026, 11, 17));
  // 100 - 70 = 30: no to 60, yes to 20, no to 15.
  expect(await balance()).toBe(10);
  expect(await listedAmounts()).toEqual([20, 70]);
});

it('debits the dollar equivalent fixed when it was created', async () => {
  const { schedule, balance, setNow } = await setUp();
  await schedule(100, '2026-12-15', 'BRL');
  setNow(new Date(2026, 11, 15));
  expect(await balance()).toBe(12462.61);
});

it('settles before checking the balance of a transfer made today', async () => {
  const { schedule, setNow } = await setUp();
  await schedule(12_000, '2026-12-15');
  setNow(new Date(2026, 11, 15));
  expect((await schedule(1_000, '2026-12-15')).body).toMatchObject({ code: 'insufficient_funds' });
});
