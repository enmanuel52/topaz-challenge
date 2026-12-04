import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { useApi } from '@/shared/api';
import { CURRENCIES, fromApiAmount } from '@/shared/money';

export const balanceKey = ['balance'] as const;

const schema = z
  .object({ currency: z.enum(CURRENCIES), accountBalance: z.number() })
  .transform(({ currency, accountBalance }) => fromApiAmount(accountBalance, currency));

/** In the account's currency. */
export function useBalance() {
  const { http } = useApi();
  return useQuery({
    queryKey: balanceKey,
    queryFn: ({ signal }) => http.request({ method: 'GET', path: '/balance', schema, signal }),
  });
}
