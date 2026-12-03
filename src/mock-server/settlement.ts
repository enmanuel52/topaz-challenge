import { and, asc, eq, lte, sql } from 'drizzle-orm';

import { today } from '@/shared/dates';

import type { ServerContext } from './context';
import { transfers, users } from './db/schema';

/**
 * Carries out the scheduled transfers that are due, earliest first, then in the order they were
 * created. One the balance cannot cover is not executed, and later smaller ones still are.
 *
 * A real bank would run this every day. Here it runs before each request, with the same result.
 */
export function settleDueTransfers({ db, clock }: Pick<ServerContext, 'db' | 'clock'>): void {
  db.transaction((tx) => {
    const due = tx
      .select()
      .from(transfers)
      .where(and(eq(transfers.status, 'scheduled'), lte(transfers.date, today(clock))))
      .orderBy(asc(transfers.date), asc(transfers.id))
      .all();

    for (const { id, userId, debitCents } of due) {
      const user = tx.select().from(users).where(eq(users.id, userId)).get();
      const isCovered = user !== undefined && user.balanceCents >= debitCents;
      if (isCovered) {
        tx.update(users)
          .set({ balanceCents: sql`${users.balanceCents} - ${debitCents}` })
          .where(eq(users.id, userId))
          .run();
      }
      tx.update(transfers)
        .set({ status: isCovered ? 'executed' : 'not_executed' })
        .where(eq(transfers.id, id))
        .run();
    }
  });
}
