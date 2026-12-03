import { createMockTransport } from '../mockTransport';
import type { MockServer } from '../server';
import { createTestServer } from '../test/createTestServer';

const request = {
  method: 'POST' as const,
  path: '/login',
  headers: {},
  body: { email: 'usuario@bancoxyz.com', password: 'BancoXYZ2026' },
  signal: new AbortController().signal,
};

it('carries a request to the server and its answer back', async () => {
  const transport = createMockTransport(createTestServer().server);
  expect(await transport(request)).toMatchObject({ status: 200, body: { user: { id: 1 } } });
});

it('resolves with error statuses', async () => {
  const transport = createMockTransport(createTestServer().server);
  expect(await transport({ ...request, body: {} })).toMatchObject({ status: 400, headers: {} });
});

it('rejects when the connection fails', async () => {
  const transport = createMockTransport(createTestServer().server);
  const body = { email: 'offline@bancoxyz.com', password: 'x' };
  await expect(transport({ ...request, body })).rejects.toThrow('Network request failed');
});

it('copies bodies as JSON does, in both directions', async () => {
  const sent = { value: NaN, skip: undefined };
  const kept = { when: new Date(0) };
  const handle = jest.fn<ReturnType<MockServer['handle']>, Parameters<MockServer['handle']>>(
    async () => ({ status: 200, body: kept }),
  );
  const response = await createMockTransport({ handle })({ ...request, body: sent });
  expect(handle.mock.calls[0]?.[0].body).toStrictEqual({ value: null });
  expect(response.body).toEqual({ when: '1970-01-01T00:00:00.000Z' });
});

it('rejects when aborted, even if the server never answers', async () => {
  const transport = createMockTransport({ handle: () => new Promise(() => undefined) });
  const controller = new AbortController();
  const pending = transport({ ...request, signal: controller.signal });
  controller.abort();
  await expect(pending).rejects.toThrow('Aborted');
  await expect(transport({ ...request, signal: controller.signal })).rejects.toThrow('Aborted');
});
