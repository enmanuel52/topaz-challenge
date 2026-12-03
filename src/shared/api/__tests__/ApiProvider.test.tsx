import { focusManager, useQuery } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';
import { z } from 'zod';

import { createMockTransport } from '@/mock-server';
import { createTestServer } from '@/mock-server/test/createTestServer';

import { ApiProvider, useApi, type Api } from '../ApiProvider';
import { createHttpClient } from '../httpClient';
import { createQueryClient } from '../queryClient';
import { createSession } from '../session';

afterEach(() => jest.restoreAllMocks());

async function setUp() {
  const server = createTestServer();
  const session = createSession();
  const transport = createMockTransport(server.server);
  const api: Api = {
    session,
    http: createHttpClient({ transport, session }),
    queryClient: createQueryClient({ retryDelay: 0 }),
  };
  session.start(await server.token());
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ApiProvider api={api}>{children}</ApiProvider>
  );
  return { api, wrapper };
}

const schema = z.object({ currency: z.string(), accountBalance: z.number() });

function useBalance() {
  const { http } = useApi();
  return useQuery({
    queryKey: ['balance'],
    queryFn: ({ signal }) => http.request({ method: 'GET', path: '/balance', schema, signal }),
  });
}

it('gives components data from the API', async () => {
  const { wrapper } = await setUp();
  const { result } = await renderHook(useBalance, { wrapper });
  await waitFor(() => expect(result.current.data?.accountBalance).toBe(12480.5));
});

it('forgets what was fetched when the session ends', async () => {
  const { api, wrapper } = await setUp();
  const { result } = await renderHook(useBalance, { wrapper });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  await act(() => api.session.end('logout'));
  expect(api.queryClient.getQueryData(['balance'])).toBeUndefined();
});

it('tells the query client whether the app is in the foreground', async () => {
  let change: (state: AppStateStatus) => void = () => undefined;
  const remove = jest.fn();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    change = listener as typeof change;
    return { remove };
  });
  const { wrapper } = await setUp();
  const { unmount } = await renderHook(useApi, { wrapper });
  await act(() => change('background'));
  expect(focusManager.isFocused()).toBe(false);
  await act(() => change('active'));
  expect(focusManager.isFocused()).toBe(true);
  await unmount();
  expect(remove).toHaveBeenCalled();
});

it('needs the provider', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  await expect(renderHook(useApi)).rejects.toThrow('useApi needs an ApiProvider');
});
