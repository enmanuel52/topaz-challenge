import { payees, transfers, users } from '../db/schema';
import { createTestDatabase } from '../test/createTestDatabase';

const user = { name: 'Ana', email: 'ana@x.co', passwordSalt: 's', passwordHash: 'h' };

it('creates an empty database from the migrations', () => {
  const db = createTestDatabase();
  db.insert(users)
    .values({ ...user, balanceCents: 100 })
    .run();
  expect(db.select().from(users).get()).toEqual({ id: 1, ...user, balanceCents: 100 });
  expect(db.select().from(transfers).all()).toEqual([]);
});

it('rejects a transfer to a payee that does not exist', () => {
  const db = createTestDatabase();
  db.insert(users)
    .values({ ...user, balanceCents: 100 })
    .run();
  const insert = () =>
    db
      .insert(transfers)
      .values({
        userId: 1,
        payeeDocument: '05234187608',
        amountCents: 1,
        currency: 'USD',
        debitCents: 1,
        date: '2026-12-03',
        status: 'executed',
      })
      .run();
  expect(insert).toThrow('FOREIGN KEY');
  db.insert(payees).values({ document: '05234187608', name: 'Joana Silva' }).run();
  expect(insert).not.toThrow();
});
