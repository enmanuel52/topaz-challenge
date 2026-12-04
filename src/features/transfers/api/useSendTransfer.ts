import { useCallback } from 'react';
import { z } from 'zod';

import { balanceKey } from '@/features/balance';
import { transfersKey } from '@/features/movements';
import { useApi } from '@/shared/api';
import { toApiAmount } from '@/shared/money';

import type { SentTransfer } from '../model/transferForm';

const responseSchema = z.object({ status: z.literal('success') });

/**
 * Sends once and never retries: the API has no idempotency key. Whatever the answer, the balance
 * and the list are read again, since a transfer without an answer may have been made.
 */
export function useSendTransfer() {
  const { http, queryClient } = useApi();

  return useCallback(
    async ({ amount, document, date }: SentTransfer): Promise<void> => {
      try {
        await http.request({
          method: 'POST',
          path: '/transfer',
          body: {
            value: toApiAmount(amount),
            currency: amount.currency,
            payeerDocument: document,
            transferDate: date,
          },
          schema: responseSchema,
        });
      } finally {
        // Not awaited: the answer does not depend on it.
        void queryClient.invalidateQueries({ queryKey: balanceKey });
        void queryClient.invalidateQueries({ queryKey: transfersKey });
      }
    },
    [http, queryClient],
  );
}
