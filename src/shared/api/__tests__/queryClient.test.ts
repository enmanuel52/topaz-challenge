import { ApiError } from '../ApiError';
import { createQueryClient, shouldRetry } from '../queryClient';

it.each([
  [new ApiError('network'), true],
  [new ApiError('timeout'), true],
  [new ApiError('http', { status: 500 }), true],
  [new ApiError('http', { status: 503 }), true],
  [new ApiError('http', { status: 400 }), false],
  [new ApiError('http', { status: 401 }), false],
  [new ApiError('http', { status: 429 }), false],
  [new ApiError('invalid_response'), false],
  [new ApiError('cancelled'), false],
  [new Error('bug'), false],
])('%s: retry is %s', (error, expected) => {
  expect(shouldRetry(0, error)).toBe(expected);
});

it('retries twice', () => {
  const error = new ApiError('network');
  expect([shouldRetry(1, error), shouldRetry(2, error)]).toEqual([true, false]);
});

it('never repeats a mutation', async () => {
  const client = createQueryClient({ retryDelay: 0 });
  const mutationFn = jest.fn().mockRejectedValue(new ApiError('network'));
  const mutation = client.getMutationCache().build(client, { mutationFn });
  await expect(mutation.execute(undefined)).rejects.toThrow('network');
  expect(mutationFn).toHaveBeenCalledTimes(1);
});
