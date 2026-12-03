import { QueryClient } from '@tanstack/react-query';

import { isApiError } from './ApiError';

const MAX_RETRIES = 2;

/** Only what may work a moment later. A wrong request stays wrong. */
export function shouldRetry(failures: number, error: unknown): boolean {
  if (failures >= MAX_RETRIES || !isApiError(error)) return false;
  return (
    error.kind === 'network' ||
    error.kind === 'timeout' ||
    (error.kind === 'http' && (error.status ?? 0) >= 500)
  );
}

type Options = { retryDelay?: number };

export function createQueryClient({ retryDelay }: Options = {}): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        ...(retryDelay !== undefined && { retryDelay }),
        staleTime: 30_000,
        // The mock server is in the app, so it answers without a connection too.
        networkMode: 'always',
      },
      mutations: {
        // The API has no idempotency key: sending a transfer again could pay twice.
        retry: false,
        networkMode: 'always',
      },
    },
  });
}
