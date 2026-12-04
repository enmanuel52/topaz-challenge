import { eq, sql } from 'drizzle-orm';
import { z } from 'zod';

import { cpfDigits, isValidCpf } from '@/shared/cpf';
import { addDays, isIsoDate, today } from '@/shared/dates';
import { ACCOUNT_CURRENCY, convert, CURRENCIES, fromApiAmount, toApiAmount } from '@/shared/money';

import { authenticate } from '../authenticate';
import type { ServerContext } from '../context';
import { payees, transfers, users } from '../db/schema';
import { errorResponse, type MockRequest, type MockResponse } from '../http';

export const MAX_DAYS_AHEAD = 365;

const bodySchema = z
  .object({
    value: z.number().positive().max(1_000_000_000_000),
    currency: z.enum(CURRENCIES),
    payeerDocument: z.string().refine(isValidCpf).transform(cpfDigits),
    transferDate: z.string().refine(isIsoDate),
  })
  // At most two decimals. Cents are compared as decimals, as they arrived.
  .refine(({ value, currency }) => toApiAmount(fromApiAmount(value, currency)) === value);

export async function transfer(
  context: ServerContext,
  request: MockRequest,
): Promise<MockResponse> {
  const { db, clock } = context;
  const { id: userId } = await authenticate(context, request);

  const parsed = bodySchema.safeParse(request.body);
  if (!parsed.success) return errorResponse(400, 'invalid_data');
  const { value, currency, payeerDocument, transferDate } = parsed.data;

  const now = today(clock);
  if (transferDate < now || transferDate > addDays(now, MAX_DAYS_AHEAD)) {
    return errorResponse(400, 'invalid_date');
  }

  const amount = fromApiAmount(value, currency);
  const debit = convert(amount, ACCOUNT_CURRENCY);
  if (debit.cents === 0) return errorResponse(400, 'amount_too_small');

  // One transaction, so that nothing changes the balance between the check and the debit.
  return db.transaction((tx) => {
    const payee = tx.select().from(payees).where(eq(payees.document, payeerDocument)).get();
    if (!payee) return errorResponse(400, 'unknown_payee');

    const isScheduled = transferDate > now;
    if (!isScheduled) {
      const account = tx.select().from(users).where(eq(users.id, userId)).get();
      if (!account || account.balanceCents < debit.cents) {
        return errorResponse(400, 'insufficient_funds');
      }
      tx.update(users)
        .set({ balanceCents: sql`${users.balanceCents} - ${debit.cents}` })
        .where(eq(users.id, userId))
        .run();
    }

    tx.insert(transfers)
      .values({
        userId,
        payeeDocument: payee.document,
        amountCents: amount.cents,
        currency,
        debitCents: debit.cents,
        date: transferDate,
        status: isScheduled ? 'scheduled' : 'executed',
      })
      .run();

    return { status: 200, body: { status: 'success' } };
  });
}
