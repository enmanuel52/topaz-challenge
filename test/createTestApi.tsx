import { createMockTransport } from '@/mock-server';
import { createTestServer } from '@/mock-server/test/createTestServer';
import {
  ApiProvider,
  createHttpClient,
  createQueryClient,
  createSession,
  type Api,
} from '@/shared/api';

/** The real client on a mock server of its own, and a wrapper for rendering with it. */
export function createTestApi() {
  const server = createTestServer();
  const session = createSession();
  const api: Api = {
    session,
    http: createHttpClient({ transport: createMockTransport(server.server), session }),
    queryClient: createQueryClient({ retryDelay: 0 }),
  };
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <ApiProvider api={api}>{children}</ApiProvider>
  );
  return { server, api, wrapper };
}
