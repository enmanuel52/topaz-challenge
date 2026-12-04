import { z } from 'zod';

import { isIsoDate, type IsoDate } from '@/shared/dates';
import { CURRENCIES, fromApiAmount, type Money } from '@/shared/money';

export type Transfer = {
  id: number;
  /** As it was sent, in the currency it was sent in. */
  amount: Money;
  date: IsoDate;
  payee: { document: string; name: string };
};

/** The API spells it "payeer". That stops here. */
export const transferSchema = z
  .object({
    id: z.number(),
    value: z.number(),
    date: z.string().refine(isIsoDate),
    currency: z.enum(CURRENCIES),
    payeer: z.object({ document: z.string(), name: z.string() }),
  })
  .transform(({ id, value, currency, date, payeer }): Transfer => ({
    id,
    amount: fromApiAmount(value, currency),
    date,
    payee: payeer,
  }));

export function isScheduled(transfer: Transfer, today: IsoDate): boolean {
  return transfer.date > today;
}

/**
 * Scheduled transfers, nearest day first, and executed ones, newest day first. On the same day,
 * scheduled ones follow the order they were created in and executed ones show the latest first.
 */
export function splitTransfers(
  transfers: readonly Transfer[],
  today: IsoDate,
): { scheduled: Transfer[]; executed: Transfer[] } {
  const scheduled = transfers.filter((transfer) => isScheduled(transfer, today));
  const executed = transfers.filter((transfer) => !isScheduled(transfer, today));
  return {
    scheduled: scheduled.sort((a, b) => compare(a.date, b.date) || a.id - b.id),
    executed: executed.sort((a, b) => compare(b.date, a.date) || b.id - a.id),
  };
}

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
