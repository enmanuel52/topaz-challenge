import { ACCOUNT_CURRENCY, money, toApiAmount } from '@/shared/money';

import { authenticate } from '../authenticate';
import type { ServerContext } from '../context';
import type { MockRequest, MockResponse } from '../http';

export async function balance(context: ServerContext, request: MockRequest): Promise<MockResponse> {
  const user = await authenticate(context, request);
  return {
    status: 200,
    body: {
      currency: ACCOUNT_CURRENCY,
      accountBalance: toApiAmount(money(user.balanceCents, ACCOUNT_CURRENCY)),
    },
  };
}
