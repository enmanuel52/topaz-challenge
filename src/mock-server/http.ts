export type MockRequest = {
  method: string;
  path: string;
  headers?: Record<string, string>;
  body?: unknown;
};

export type MockResponse = { status: number; headers?: Record<string, string>; body: unknown };

/** Lets a handler, or a guard it calls, answer with an error from any depth. */
export class HttpError extends Error {
  constructor(readonly response: MockResponse) {
    super(`HTTP ${response.status}`);
  }
}

/** `code` extends the documented contract, so the app can explain what was wrong. */
export function errorResponse(
  status: number,
  code: string,
  headers?: Record<string, string>,
): MockResponse {
  return { status, headers, body: { status: 'error', code } };
}
