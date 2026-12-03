import { createMockTransport } from '@/mock-server';
import { createDeviceServer } from '@/mock-server/device';
import { createHttpClient, createQueryClient, createSession, type Api } from '@/shared/api';

/** Composition root: the only place that knows the API is a mock. */
export function createApi(): Api {
  const session = createSession();
  return {
    session,
    http: createHttpClient({ transport: createMockTransport(createDeviceServer()), session }),
    queryClient: createQueryClient(),
  };
}
