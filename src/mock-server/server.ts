import type { ServerContext } from './context';
import { seed } from './db/seed';
import { createFaults } from './faults';
import { balance } from './handlers/balance';
import { login } from './handlers/login';
import { transfer } from './handlers/transfer';
import { transferList } from './handlers/transferList';
import { errorResponse, HttpError, type MockRequest, type MockResponse } from './http';
import type { Latency } from './latency';
import { settleDueTransfers } from './settlement';

type Handler = (
  context: ServerContext,
  request: MockRequest,
) => MockResponse | Promise<MockResponse>;

const ROUTES: Record<string, Handler> = {
  'POST /login': login,
  'POST /transfer': transfer,
  'GET /balance': balance,
  'GET /transferlist': transferList,
};

export type MockServer = { handle: (request: MockRequest) => Promise<MockResponse> };

/** A server in memory: it knows nothing about how requests reach it. */
export function createMockServer(context: ServerContext & { latency: Latency }): MockServer {
  const withFaults = createFaults(context);
  let ready: Promise<void> | undefined;

  function start(): Promise<void> {
    ready ??= seed(context.db, context.clock, context.crypto).catch((error: unknown) => {
      ready = undefined; // The next request tries again.
      throw error;
    });
    return ready;
  }

  async function route(request: MockRequest): Promise<MockResponse> {
    const handler = ROUTES[`${request.method} ${request.path}`];
    if (!handler) return errorResponse(404, 'not_found');
    try {
      return await handler(context, request);
    } catch (error) {
      if (error instanceof HttpError) return error.response;
      throw error;
    }
  }

  return {
    async handle(request) {
      await Promise.all([start(), context.latency()]);
      settleDueTransfers(context);
      return withFaults(request, () => route(request));
    },
  };
}
