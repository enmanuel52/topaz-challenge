import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createMockTransport } from '@/mock-server';
import { createTestServer } from '@/mock-server/test/createTestServer';
import {
  ApiProvider,
  createHttpClient,
  createQueryClient,
  createSession,
  type Api,
} from '@/shared/api';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, right: 0, bottom: 34, left: 0 },
};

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
    <SafeAreaProvider initialMetrics={metrics}>
      <ApiProvider api={api}>{children}</ApiProvider>
    </SafeAreaProvider>
  );
  return { server, api, wrapper };
}
