import type { z } from 'zod';

import { ApiError, errorFromResponse } from './ApiError';
import type { Session } from './session';
import type { HttpRequest, HttpResponse, Transport } from './transport';

export const TIMEOUT_MS = 15_000;

type RequestOptions<T> = {
  method: HttpRequest['method'];
  path: string;
  /** Checks the answer before anything else sees it. */
  schema: z.ZodType<T>;
  body?: unknown;
  signal?: AbortSignal;
  /** False for login, where a 401 means wrong credentials. */
  authenticated?: boolean;
};

export type HttpClient = { request: <T>(options: RequestOptions<T>) => Promise<T> };

type HttpClientOptions = { transport: Transport; session: Session; timeoutMs?: number };

export function createHttpClient({
  transport,
  session,
  timeoutMs = TIMEOUT_MS,
}: HttpClientOptions): HttpClient {
  return {
    async request({ method, path, schema, body, signal, authenticated = true }) {
      const epoch = session.epoch();
      const token = authenticated ? session.token() : null;
      if (authenticated && token === null) throw new ApiError('cancelled');

      const headers: Record<string, string> = { accept: 'application/json' };
      if (token !== null) headers.authorization = `Bearer ${token}`;

      const isOutdated = () => session.epoch() !== epoch;
      const response = await send(
        transport,
        { method, path, body, headers },
        timeoutMs,
        signal,
      ).catch((error: unknown) => {
        throw isOutdated() ? new ApiError('cancelled') : error;
      });

      // An answer for an earlier session must not reach, or end, the current one.
      if (isOutdated()) throw new ApiError('cancelled');
      if (authenticated && response.status === 401) session.end('unauthorized');
      if (response.status < 200 || response.status > 299) throw errorFromResponse(response);

      const parsed = schema.safeParse(response.body);
      if (!parsed.success) throw new ApiError('invalid_response', { cause: parsed.error });
      return parsed.data;
    },
  };
}

/** One signal for the transport from two reasons to stop, kept apart in the error. */
async function send(
  transport: Transport,
  request: Omit<HttpRequest, 'signal'>,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<HttpResponse> {
  if (signal?.aborted) throw new ApiError('cancelled');

  const controller = new AbortController();
  let reason: 'cancelled' | 'timeout' | undefined;
  const cancel = () => {
    reason ??= 'cancelled';
    controller.abort();
  };
  const timer = setTimeout(() => {
    reason ??= 'timeout';
    controller.abort();
  }, timeoutMs);
  signal?.addEventListener('abort', cancel);

  try {
    return await transport({ ...request, signal: controller.signal });
  } catch (cause) {
    throw new ApiError(reason ?? 'network', { cause });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
