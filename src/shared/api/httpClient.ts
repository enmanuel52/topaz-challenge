import type { z } from 'zod';

import { ApiError, errorFromResponse } from './ApiError';
import type { HttpRequest, HttpResponse, Transport } from './transport';

export const TIMEOUT_MS = 15_000;

type RequestOptions<T> = {
  method: HttpRequest['method'];
  path: string;
  /** Checks the answer before anything else sees it. */
  schema: z.ZodType<T>;
  body?: unknown;
  signal?: AbortSignal;
};

export type HttpClient = { request: <T>(options: RequestOptions<T>) => Promise<T> };

type HttpClientOptions = { transport: Transport; timeoutMs?: number };

export function createHttpClient({
  transport,
  timeoutMs = TIMEOUT_MS,
}: HttpClientOptions): HttpClient {
  return {
    async request({ method, path, schema, body, signal }) {
      const response = await send(
        transport,
        { method, path, body, headers: { accept: 'application/json' } },
        timeoutMs,
        signal,
      );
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
