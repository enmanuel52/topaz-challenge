import { isValidCpf } from '@/shared/cpf';
import { CURRENCIES } from '@/shared/money';

import { payees, transfers, users } from '../db/schema';
import { DEMO_USER, seed } from '../db/seed';
import { createTestDatabase } from '../test/createTestDatabase';
import { testCrypto } from '../test/testCrypto';

const clock = () => new Date(2026, 11, 3, 23, 30);

async function seeded() {
  const db = createTestDatabase();
  await seed(db, clock, testCrypto);
  return db;
}

it('creates the demo account without storing its password', async () => {
  const user = (await seeded()).select().from(users).get();
  expect(user).toMatchObject({ email: DEMO_USER.email, balanceCents: 1_248_050 });
  expect(JSON.stringify(user)).not.toContain(DEMO_USER.password);
});

it('salts the password of each install differently', async () => {
  const [one, two] = [await seeded(), await seeded()].map((db) => db.select().from(users).get());
  expect(one?.passwordHash).not.toBe(two?.passwordHash);
});

it('uses valid documents', async () => {
  const documents = (await seeded()).select().from(payees).all();
  expect(documents).toHaveLength(6);
  expect(documents.filter((payee) => !isValidCpf(payee.document))).toEqual([]);
});

it('creates 60 transfers in three currencies over six months, dated from today', async () => {
  const rows = (await seeded()).select().from(transfers).all();
  expect(rows).toHaveLength(60);
  expect(new Set(rows.map((row) => row.currency))).toEqual(new Set(CURRENCIES));
  const dates = rows.map((row) => row.date).sort();
  expect(dates[0]).toBe('2026-06-06');
  expect(dates).toContain('2026-12-03');
  expect(rows.every((row) => row.amountCents > 0 && row.debitCents > 0)).toBe(true);
});

it('schedules exactly the transfers dated after today', async () => {
  const rows = (await seeded()).select().from(transfers).all();
  const scheduled = rows.filter((row) => row.status === 'scheduled').map((row) => row.date);
  expect(scheduled).toEqual(['2026-12-15', '2026-12-23']);
  expect(rows.filter((row) => row.date > '2026-12-03')).toHaveLength(2);
});

it('does not seed twice', async () => {
  const db = await seeded();
  db.update(users).set({ balanceCents: 5 }).run();
  await seed(db, clock, testCrypto);
  expect(db.select().from(users).all()).toHaveLength(1);
  expect(db.select().from(users).get()?.balanceCents).toBe(5);
  expect(db.select().from(transfers).all()).toHaveLength(60);
});
