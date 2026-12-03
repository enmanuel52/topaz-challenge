import { z } from 'zod';

import { ApiError } from '../ApiError';
import { createHttpClient } from '../httpClient';
import { createSession } from '../session';
import type { HttpRequest, HttpResponse, Transport } from '../transport';

const schema = z.object({ value: z.number() });

function answering(response: Partial<HttpResponse>) {
  return jest.fn<Promise<HttpResponse>, [HttpRequest]>(async () => ({
    status: 200,
    headers: {},
    body: { value: 1 },
    ...response,
  }));
}

/** Never answers, and rejects like fetch when aborted. */
const hanging: Transport = ({ signal }) =>
  new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(new Error('Aborted')));
  });

function loggedIn(token = 'token-1') {
  const session = createSession();
  session.start(token);
  return session;
}

function get(transport: Transport, options: { signal?: AbortSignal; timeoutMs?: number } = {}) {
  const client = createHttpClient({ transport, session: loggedIn(), timeoutMs: options.timeoutMs });
  return client.request({ method: 'GET', path: '/x', schema, signal: options.signal });
}

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error: unknown = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  if (!(error instanceof ApiError)) throw new Error('Expected an ApiError');
  return error;
}

it('sends the request and answers with the checked body', async () => {
  const transport = answering({ body: { value: 5, extra: 'dropped' } });
  const client = createHttpClient({ transport, session: loggedIn() });
  const answer = await client.request({ method: 'POST', path: '/x', body: { a: 1 }, schema });
  expect(answer).toEqual({ value: 5 });
  expect(transport.mock.calls[0]?.[0]).toMatchObject({
    method: 'POST',
    path: '/x',
    body: { a: 1 },
  });
});

it('rejects an answer with another shape', async () => {
  expect((await errorOf(get(answering({ body: { value: 'one' } })))).kind).toBe('invalid_response');
});

it('explains an error status', async () => {
  const error = await errorOf(
    get(answering({ status: 429, headers: { 'retry-after': '30' }, body: { code: 'too_many' } })),
  );
  expect(error).toMatchObject({
    kind: 'http',
    status: 429,
    code: 'too_many',
    retryAfterSeconds: 30,
  });
});

it.each([null, 'text', {}, { code: 5 }])('copes with the error body %j', async (body) => {
  const error = await errorOf(get(answering({ status: 500, body })));
  expect(error).toMatchObject({ status: 500, code: undefined, retryAfterSeconds: undefined });
});

it('reports a failed connection', async () => {
  const transport: Transport = () => Promise.reject(new TypeError('Network request failed'));
  expect((await errorOf(get(transport))).kind).toBe('network');
});

it('gives up after the timeout', async () => {
  expect((await errorOf(get(hanging, { timeoutMs: 5 }))).kind).toBe('timeout');
});

it('stops when the caller cancels', async () => {
  const controller = new AbortController();
  const pending = errorOf(get(hanging, { signal: controller.signal }));
  controller.abort();
  expect((await pending).kind).toBe('cancelled');
});

it('sends nothing when already cancelled', async () => {
  const controller = new AbortController();
  controller.abort();
  const transport = answering({});
  expect((await errorOf(get(transport, { signal: controller.signal }))).kind).toBe('cancelled');
  expect(transport).not.toHaveBeenCalled();
});

it('never puts request data in the error', async () => {
  const client = createHttpClient({
    transport: answering({ status: 401, body: {} }),
    session: loggedIn(),
  });
  const error = await errorOf(
    client.request({ method: 'POST', path: '/login', body: { password: 'secret' }, schema }),
  );
  expect(`${error.message} ${JSON.stringify(error)}`).not.toContain('secret');
});

describe('session', () => {
  const unauthorized = { status: 401, body: { code: 'invalid_token' } };

  /** Answers when the test says so. */
  function deferred() {
    let answer: (response: HttpResponse) => void = () => undefined;
    const transport: Transport = () =>
      new Promise((resolve) => {
        answer = resolve;
      });
    return {
      transport,
      answer: (response: Partial<HttpResponse>) =>
        answer({ status: 200, headers: {}, body: { value: 1 }, ...response }),
    };
  }

  function client(transport: Transport, session = loggedIn()) {
    const { request } = createHttpClient({ transport, session });
    return {
      get: () => request({ method: 'GET', path: '/x', schema }),
      login: () => request({ method: 'POST', path: '/login', schema, authenticated: false }),
    };
  }

  it('sends the token, except to login', async () => {
    const transport = answering({});
    await client(transport).get();
    await client(transport).login();
    const headers = transport.mock.calls.map(([request]) => request.headers.authorization);
    expect(headers).toEqual(['Bearer token-1', undefined]);
  });

  it('sends nothing that needs a session without one', async () => {
    const transport = answering({});
    expect((await errorOf(client(transport, createSession()).get())).kind).toBe('cancelled');
    expect(transport).not.toHaveBeenCalled();
  });

  it('ends on a 401, once, and says why', async () => {
    const session = loggedIn();
    const onEnd = jest.fn();
    session.onEnd(onEnd);
    const { get: send } = client(answering(unauthorized), session);
    const errors = await Promise.all([errorOf(send()), errorOf(send())]);
    expect(session.token()).toBeNull();
    expect(onEnd.mock.calls).toEqual([['unauthorized']]);
    expect(errors[0]).toMatchObject({ kind: 'http', status: 401 });
  });

  it('survives a login with wrong credentials', async () => {
    const session = loggedIn();
    expect((await errorOf(client(answering(unauthorized), session).login())).status).toBe(401);
    expect(session.token()).toBe('token-1');
  });

  it('survives other errors', async () => {
    const session = loggedIn();
    await errorOf(client(answering({ status: 500 }), session).get());
    expect(session.token()).toBe('token-1');
  });

  it('drops data that arrives after logging out', async () => {
    const session = loggedIn();
    const { transport, answer } = deferred();
    const pending = errorOf(client(transport, session).get());
    session.end('logout');
    answer({});
    expect((await pending).kind).toBe('cancelled');
  });

  it('drops a failure that arrives after logging out', async () => {
    const session = loggedIn();
    const transport: Transport = async () => {
      session.end('logout');
      throw new TypeError('Network request failed');
    };
    expect((await errorOf(client(transport, session).get())).kind).toBe('cancelled');
  });

  it('is not ended by a late 401 for the previous user', async () => {
    const session = loggedIn();
    const { transport, answer } = deferred();
    const pending = errorOf(client(transport, session).get());
    session.end('logout');
    session.start('token-2');
    answer(unauthorized);
    expect((await pending).kind).toBe('cancelled');
    expect(session.token()).toBe('token-2');
  });

  it('stops telling listeners that left', () => {
    const session = loggedIn();
    const onEnd = jest.fn();
    session.onEnd(onEnd)();
    session.end('logout');
    expect(onEnd).not.toHaveBeenCalled();
  });
});
