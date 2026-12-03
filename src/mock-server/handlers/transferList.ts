import { and, desc, eq, ne } from 'drizzle-orm';

import { money, toApiAmount } from '@/shared/money';

import { authenticate } from '../authenticate';
import type { ServerContext } from '../context';
import { payees, transfers } from '../db/schema';
import type { MockRequest, MockResponse } from '../http';

/** Newest day first. `id` extends the documented contract. */
export async function transferList(
  context: ServerContext,
  request: MockRequest,
): Promise<MockResponse> {
  const user = await authenticate(context, request);
  const rows = context.db
    .select()
    .from(transfers)
    .innerJoin(payees, eq(payees.document, transfers.payeeDocument))
    .where(and(eq(transfers.userId, user.id), ne(transfers.status, 'not_executed')))
    .orderBy(desc(transfers.date), desc(transfers.id))
    .all();

  return {
    status: 200,
    body: rows.map(({ transfers: transfer, payees: payee }) => ({
      id: transfer.id,
      value: toApiAmount(money(transfer.amountCents, transfer.currency)),
      date: transfer.date,
      currency: transfer.currency,
      payeer: { document: payee.document, name: payee.name },
    })),
  };
}
