import type { ServerContext } from './context';
import { errorResponse, type MockRequest, type MockResponse } from './http';

/** The connection failed: the app cannot know whether the request was processed. */
export class MockNetworkError extends Error {
  constructor() {
    super('Network request failed');
  }
}

export const OUTAGE_SECONDS = 15;

/** Documented inputs that cause an error on purpose. Errors never happen at random. */
export const FAULT_EMAILS = { error: 'error@bancoxyz.com', offline: 'offline@bancoxyz.com' };
export const FAULT_VALUES = {
  /** 500, nothing is sent. */
  error: 1313.13,
  /** The connection fails before the server processes it. */
  offline: 1414.14,
  /** It is processed, but the answer is lost. */
  lostResponse: 1515.15,
  /** 401, as if the session had been revoked. */
  unauthorized: 1616.16,
  /** 500, and so do the balance and the list for the next 15 seconds. */
  outage: 1717.17,
};

type Next = () => Promise<MockResponse>;

const serverError = () => errorResponse(500, 'internal_error');

function field(body: unknown, name: string): unknown {
  return typeof body === 'object' && body !== null
    ? (body as Record<string, unknown>)[name]
    : undefined;
}

export function createFaults({ clock }: Pick<ServerContext, 'clock'>) {
  let outageUntil = 0;

  return async function withFaults(request: MockRequest, next: Next): Promise<MockResponse> {
    if (request.method === 'GET' && clock().getTime() < outageUntil) return serverError();

    if (request.path === '/login') {
      const email = field(request.body, 'email');
      if (email === FAULT_EMAILS.error) return serverError();
      if (email === FAULT_EMAILS.offline) throw new MockNetworkError();
    }

    if (request.path === '/transfer') {
      switch (field(request.body, 'value')) {
        case FAULT_VALUES.error:
          return serverError();
        case FAULT_VALUES.offline:
          throw new MockNetworkError();
        case FAULT_VALUES.lostResponse:
          await next();
          throw new MockNetworkError();
        case FAULT_VALUES.unauthorized:
          return errorResponse(401, 'invalid_token');
        case FAULT_VALUES.outage:
          outageUntil = clock().getTime() + OUTAGE_SECONDS * 1000;
          return serverError();
      }
    }

    return next();
  };
}
