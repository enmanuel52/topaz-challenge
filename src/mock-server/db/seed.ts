import { addDays, today, type Clock, type IsoDate } from '@/shared/dates';
import { ACCOUNT_CURRENCY, convert, CURRENCIES, money, type Currency } from '@/shared/money';

import { hashPassword, randomHex, type CryptoProvider } from '../crypto';
import type { Database } from './database';
import { payees, transfers, users } from './schema';

/** Fictional credentials, published in the README. */
export const DEMO_USER = {
  name: 'Enmanuel O.',
  email: 'usuario@bancoxyz.com',
  password: 'BancoXYZ2026',
  balanceCents: 1_248_050,
};

export const PAYEES = {
  joana: { document: '05234187608', name: 'Joana Silva' },
  maria: { document: '41841563803', name: 'María González' },
  pedro: { document: '27140872058', name: 'Pedro Alves' },
  carlos: { document: '90341566721', name: 'Carlos Méndez' },
  ana: { document: '65541563640', name: 'Ana Rodrigues' },
  lucia: { document: '33441562763', name: 'Lucía Fernández' },
} as const;

type SeedTransfer = {
  payee: keyof typeof PAYEES;
  cents: number;
  currency: Currency;
  /** Relative to the first launch. */
  day: number;
};

/** The transfers drawn in the design. */
const DRAWN: SeedTransfer[] = [
  { payee: 'joana', cents: 60_000, currency: 'USD', day: -8 },
  { payee: 'lucia', cents: 7_590, currency: 'USD', day: -5 },
  { payee: 'ana', cents: 230_000, currency: 'USD', day: -2 },
  { payee: 'carlos', cents: 42_000, currency: 'USD', day: -1 },
  { payee: 'pedro', cents: 198_000, currency: 'USD', day: -1 },
  { payee: 'maria', cents: 35_000, currency: 'USD', day: 0 },
  { payee: 'joana', cents: 125_000, currency: 'USD', day: 12 },
  { payee: 'carlos', cents: 300_000, currency: 'BRL', day: 20 },
];

const HISTORY_LENGTH = 52;
const HISTORY_DAYS = 180;
/** Keeps amounts in each currency worth about the same. */
const SCALE: Record<Currency, number> = { USD: 1, BRL: 5, UYU: 40 };

/** Six months of older transfers, oldest first. The same on every install: nothing is random. */
function history(): SeedTransfer[] {
  const names = Object.keys(PAYEES) as (keyof typeof PAYEES)[];
  return Array.from({ length: HISTORY_LENGTH }, (_, i) => {
    const currency = CURRENCIES[i % CURRENCIES.length] ?? ACCOUNT_CURRENCY;
    return {
      payee: names[(i * 5 + Math.floor(i / 6)) % names.length] ?? 'joana',
      cents: (1_000 + ((i * 7_919) % 90_000)) * SCALE[currency],
      currency,
      day: -HISTORY_DAYS + Math.round((i * (HISTORY_DAYS - 10)) / (HISTORY_LENGTH - 1)),
    };
  });
}

/** Fills an empty database. Does nothing once there is a user. */
export async function seed(db: Database, clock: Clock, crypto: CryptoProvider): Promise<void> {
  if (db.select().from(users).get()) return;

  const passwordSalt = randomHex(crypto, 16);
  const passwordHash = await hashPassword(crypto, DEMO_USER.password, passwordSalt);
  const now: IsoDate = today(clock);

  db.transaction((tx) => {
    const user = tx
      .insert(users)
      .values({
        name: DEMO_USER.name,
        email: DEMO_USER.email,
        balanceCents: DEMO_USER.balanceCents,
        passwordSalt,
        passwordHash,
      })
      .returning()
      .get();
    tx.insert(payees).values(Object.values(PAYEES)).run();
    tx.insert(transfers)
      .values(
        [...history(), ...DRAWN].map(({ payee, cents, currency, day }) => ({
          userId: user.id,
          payeeDocument: PAYEES[payee].document,
          amountCents: cents,
          currency,
          debitCents: convert(money(cents, currency), ACCOUNT_CURRENCY).cents,
          date: addDays(now, day),
          status: day > 0 ? ('scheduled' as const) : ('executed' as const),
        })),
      )
      .run();
  });
}
