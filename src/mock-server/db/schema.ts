import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { CURRENCIES } from '../../shared/money/currency';

export const users = sqliteTable('users', {
  id: integer().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  email: text().notNull().unique(),
  passwordSalt: text().notNull(),
  passwordHash: text().notNull(),
  /** In the account currency. */
  balanceCents: integer().notNull(),
});

/** Only a hash of each token is kept, as a real server would. Tokens never expire. */
export const sessions = sqliteTable('sessions', {
  tokenHash: text().primaryKey(),
  userId: integer()
    .notNull()
    .references(() => users.id),
});

/** Kept for unknown emails too, so that throttling does not reveal which accounts exist. */
export const loginAttempts = sqliteTable('login_attempts', {
  email: text().primaryKey(),
  failures: integer().notNull(),
  blockedUntil: integer(),
});

export const payees = sqliteTable('payees', {
  /** CPF, digits only. */
  document: text().primaryKey(),
  name: text().notNull(),
});

export const TRANSFER_STATUSES = ['executed', 'scheduled', 'not_executed'] as const;

export const transfers = sqliteTable(
  'transfers',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    userId: integer()
      .notNull()
      .references(() => users.id),
    payeeDocument: text()
      .notNull()
      .references(() => payees.document),
    /** What was sent, in the currency it was sent in. */
    amountCents: integer().notNull(),
    currency: text({ enum: CURRENCIES }).notNull(),
    /** What the account pays, converted once when the transfer is created. */
    debitCents: integer().notNull(),
    /** A calendar day, YYYY-MM-DD. */
    date: text().notNull(),
    status: text({ enum: TRANSFER_STATUSES }).notNull(),
  },
  (table) => [index('transfers_user_date').on(table.userId, table.date)],
);
