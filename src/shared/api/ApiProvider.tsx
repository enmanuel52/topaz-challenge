import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { createContext, use, useEffect } from 'react';

import type { HttpClient } from './httpClient';
import type { Session } from './session';
import { useFocusRefetch } from './useFocusRefetch';

export type Api = { http: HttpClient; session: Session; queryClient: QueryClient };

const ApiContext = createContext<Api | null>(null);

export function ApiProvider({ api, children }: { api: Api; children: React.ReactNode }) {
  const { session, queryClient } = api;
  useFocusRefetch();

  // What one user fetched must not be there for the next.
  useEffect(() => session.onEnd(() => queryClient.clear()), [session, queryClient]);

  return (
    <ApiContext value={api}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </ApiContext>
  );
}

export function useApi(): Api {
  const api = use(ApiContext);
  if (!api) throw new Error('useApi needs an ApiProvider');
  return api;
}
