import { desc } from 'drizzle-orm';

import { transfers, users } from '../db/schema';
import { PAYEES } from '../db/seed';
import { createTestServer } from '../test/createTestServer';

const VALID = {
  value: 100,
  currency: 'USD',
  payeerDocument: PAYEES.joana.document,
  transferDate: '2026-12-03',
};

async function setUp() {
  const server = createTestServer();
  const token = await server.token();
  return {
    ...server,
    transfer: (changes: object = {}) =>
      server.send('POST', '/transfer', { token, body: { ...VALID, ...changes } }),
    balance: () => server.db.select().from(users).get()?.balanceCents,
    last: () => server.db.select().from(transfers).orderBy(desc(transfers.id)).get(),
    count: () => server.db.select().from(transfers).all().length,
  };
}

it('needs a valid token', async () => {
  const { send } = createTestServer();
  expect((await send('POST', '/transfer', { body: VALID })).status).toBe(401);
});

it('debits a transfer made today', async () => {
  const { transfer, balance, last } = await setUp();
  expect(await transfer()).toEqual({ status: 200, body: { status: 'success' } });
  expect(balance()).toBe(1_238_050);
  expect(last()).toMatchObject({ amountCents: 10_000, debitCents: 10_000, status: 'executed' });
});

it('debits the dollar equivalent and keeps the amount as it was sent', async () => {
  const { transfer, balance, last } = await setUp();
  await transfer({ value: 100, currency: 'BRL' });
  // 100 / 5.589458 = 17.8908...
  expect(last()).toMatchObject({ amountCents: 10_000, currency: 'BRL', debitCents: 1_789 });
  expect(balance()).toBe(1_248_050 - 1_789);
});

it('accepts a document with or without punctuation', async () => {
  const { transfer, last } = await setUp();
  expect((await transfer({ payeerDocument: '052.341.876-08' })).status).toBe(200);
  expect(last()?.payeeDocument).toBe('05234187608');
});

describe('balance limit', () => {
  it('allows spending all of it, and no more', async () => {
    const { transfer, balance, count } = await setUp();
    const before = count();
    expect(await transfer({ value: 12480.51 })).toMatchObject({
      status: 400,
      body: { status: 'error', code: 'insufficient_funds' },
    });
    expect([balance(), count()]).toEqual([1_248_050, before]);
    expect((await transfer({ value: 12480.5 })).status).toBe(200);
    expect(balance()).toBe(0);
  });

  it('holds when transfers arrive together', async () => {
    const { transfer, balance } = await setUp();
    const responses = await Promise.all([1, 2, 3].map(() => transfer({ value: 6000 })));
    expect(responses.filter((response) => response.status === 200)).toHaveLength(2);
    expect(balance()).toBe(48_050);
  });
});

describe('scheduling', () => {
  it('does not debit yet, nor look at the balance', async () => {
    const { transfer, balance, last } = await setUp();
    expect((await transfer({ value: 50_000, transferDate: '2026-12-04' })).status).toBe(200);
    expect(balance()).toBe(1_248_050);
    expect(last()).toMatchObject({ status: 'scheduled', date: '2026-12-04' });
  });

  it.each([
    ['2026-12-02', 400],
    ['2027-12-03', 200],
    ['2027-12-04', 400],
  ])('on %s answers %i', async (transferDate, status) => {
    const { transfer } = await setUp();
    expect((await transfer({ transferDate })).status).toBe(status);
  });
});

it.each([
  [{ payeerDocument: '11144477735' }, 'unknown_payee'],
  [{ payeerDocument: '05234187612' }, 'invalid_data'],
  [{ value: 0 }, 'invalid_data'],
  [{ value: -5 }, 'invalid_data'],
  [{ value: 1.005 }, 'invalid_data'],
  [{ value: '100' }, 'invalid_data'],
  [{ value: NaN }, 'invalid_data'],
  [{ value: Infinity }, 'invalid_data'],
  [{ currency: 'EUR' }, 'invalid_data'],
  [{ transferDate: '03/12/2026' }, 'invalid_data'],
  [{ transferDate: '2027-02-30' }, 'invalid_data'],
  [{ value: 0.01, currency: 'UYU' }, 'amount_too_small'],
  [{ value: 0.02, currency: 'BRL' }, 'amount_too_small'],
])('rejects %j with %s and changes nothing', async (changes, code) => {
  const { transfer, balance, count } = await setUp();
  const before = count();
  expect(await transfer(changes)).toMatchObject({ status: 400, body: { status: 'error', code } });
  expect([balance(), count()]).toEqual([1_248_050, before]);
});

it.each([0.01, 0.07, 0.29, 1.15, 4.35, 8.2, 1234.56])(
  'accepts the decimals of %d',
  async (value) => {
    const { transfer } = await setUp();
    expect((await transfer({ value })).status).toBe(200);
  },
);
