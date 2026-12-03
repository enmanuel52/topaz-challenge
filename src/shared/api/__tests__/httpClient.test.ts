import { z } from 'zod';

import { ApiError } from '../ApiError';
import { createHttpClient } from '../httpClient';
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

function get(transport: Transport, options: { signal?: AbortSignal; timeoutMs?: number } = {}) {
  const client = createHttpClient({ transport, timeoutMs: options.timeoutMs });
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
  const client = createHttpClient({ transport });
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
  const client = createHttpClient({ transport: answering({ status: 401, body: {} }) });
  const error = await errorOf(
    client.request({ method: 'POST', path: '/login', body: { password: 'secret' }, schema }),
  );
  expect(`${error.message} ${JSON.stringify(error)}`).not.toContain('secret');
});
