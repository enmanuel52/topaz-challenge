import { z } from 'zod';

import type { HttpResponse } from './transport';

export type ApiErrorKind =
  /** The server answered with an error status. */
  | 'http'
  /** No answer. A request that changes something may or may not have been processed. */
  | 'network'
  | 'timeout'
  /** The answer does not have the agreed shape. */
  | 'invalid_response'
  /** Nobody is waiting for the answer any more. Never shown to the user. */
  | 'cancelled';

type Details = { status?: number; code?: string; retryAfterSeconds?: number; cause?: unknown };

/** The only error the API layer throws. Holds no request data, so it is safe to log. */
export class ApiError extends Error {
  override readonly name = 'ApiError';
  readonly status?: number;
  readonly code?: string;
  readonly retryAfterSeconds?: number;

  constructor(
    readonly kind: ApiErrorKind,
    { status, code, retryAfterSeconds, cause }: Details = {},
  ) {
    super([kind, status, code].filter(Boolean).join(' '), { cause });
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

const errorBodySchema = z.object({ code: z.string() });

export function errorFromResponse({ status, headers, body }: HttpResponse): ApiError {
  const retryAfter = Number(headers['retry-after']);
  return new ApiError('http', {
    status,
    code: errorBodySchema.safeParse(body).data?.code,
    retryAfterSeconds: retryAfter > 0 ? retryAfter : undefined,
  });
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
