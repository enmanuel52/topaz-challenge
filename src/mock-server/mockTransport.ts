import type { HttpResponse, Transport } from '@/shared/api';

import type { MockServer } from './server';

/** What is sent over a network is a copy, as JSON. Values that JSON lacks do not survive it. */
function overTheWire(value: unknown): unknown {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function aborted(signal: AbortSignal): Promise<never> {
  return new Promise((_, reject) => {
    const abort = () => reject(new Error('Aborted'));
    if (signal.aborted) abort();
    else signal.addEventListener('abort', abort, { once: true });
  });
}

/** Reaches the mock server as if through a network: aborting does not undo what it has received. */
export function createMockTransport(server: MockServer): Transport {
  return async ({ method, path, headers, body, signal }) => {
    const answer = server
      .handle({ method, path, headers, body: overTheWire(body) })
      .then<HttpResponse>((response) => ({
        status: response.status,
        headers: response.headers ?? {},
        body: overTheWire(response.body),
      }));
    return Promise.race([answer, aborted(signal)]);
  };
}
