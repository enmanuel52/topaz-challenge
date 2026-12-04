export type HttpRequest = {
  method: 'GET' | 'POST';
  path: string;
  headers: Record<string, string>;
  body?: unknown;
  signal: AbortSignal;
};

/** Header names are lower case. */
export type HttpResponse = { status: number; headers: Record<string, string>; body: unknown };

/**
 * Carries a request to the API. Rejects only when there is no response; any status resolves.
 * Moving to a real API means writing one of these with fetch.
 */
export type Transport = (request: HttpRequest) => Promise<HttpResponse>;
