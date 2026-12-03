import { act, renderHook } from '@testing-library/react-native';

import { createTestApi } from '../../../../test/createTestApi';
import { credentialsSchema } from '../model/credentials';
import { SIGNED_OUT, useSessionStore } from '../model/sessionStore';
import { firstName } from '../model/user';
import { useSessionSync } from '../hooks/useSessionSync';
import { useSignIn } from '../hooks/useSignIn';
import { useSignOut } from '../hooks/useSignOut';

const VALID = { email: 'usuario@bancoxyz.com', password: 'BancoXYZ2026' };

beforeEach(() => useSessionStore.setState(SIGNED_OUT));

async function setUp() {
  const { api, wrapper, server } = createTestApi();
  const { result } = await renderHook(
    () => {
      useSessionSync();
      return { signIn: useSignIn(), signOut: useSignOut() };
    },
    { wrapper },
  );
  return {
    api,
    server,
    signIn: (credentials = VALID) => act(() => result.current.signIn(credentials)),
    signOut: () => act(() => result.current.signOut()),
  };
}

it('signs in: the token goes to the session, the user to the screens', async () => {
  const { api, signIn } = await setUp();
  await signIn();
  expect(api.session.token()).toEqual(expect.any(String));
  expect(useSessionStore.getState().user).toMatchObject({ id: 1, email: VALID.email });
  expect(JSON.stringify(useSessionStore.getState())).not.toContain(api.session.token());
});

it('stays signed out with the wrong password', async () => {
  const { api, signIn } = await setUp();
  await expect(signIn({ ...VALID, password: 'wrong' })).rejects.toMatchObject({ status: 401 });
  expect(api.session.token()).toBeNull();
  expect(useSessionStore.getState()).toMatchObject({ user: null, endReason: null });
});

it('keeps nothing the user typed in the query cache', async () => {
  const { api, signIn } = await setUp();
  await signIn();
  expect(api.queryClient.getMutationCache().getAll()).toEqual([]);
  expect(api.queryClient.getQueryCache().getAll()).toEqual([]);
});

it('signs out completely', async () => {
  const { api, signIn, signOut } = await setUp();
  await signIn();
  api.queryClient.setQueryData(['balance'], 1);
  await signOut();
  expect(api.session.token()).toBeNull();
  expect(api.queryClient.getQueryData(['balance'])).toBeUndefined();
  expect(useSessionStore.getState()).toMatchObject({ user: null, endReason: 'logout' });
});

it('remembers that the server ended the session until the next login', async () => {
  const { api, signIn } = await setUp();
  await signIn();
  await act(() => api.session.end('unauthorized'));
  expect(useSessionStore.getState()).toMatchObject({ user: null, endReason: 'unauthorized' });
  await signIn();
  expect(useSessionStore.getState().endReason).toBeNull();
});

describe('credentials', () => {
  const firstError = (value: object) =>
    credentialsSchema.safeParse(value).error?.issues[0]?.message;

  it('trims the email but not the password', () => {
    expect(credentialsSchema.parse({ email: ' a@b.co ', password: ' x ' })).toEqual({
      email: 'a@b.co',
      password: ' x ',
    });
  });

  it.each([
    [{ email: '  ', password: 'x' }, 'emailRequired'],
    [{ email: 'a@b', password: 'x' }, 'emailInvalid'],
    [{ email: 'a@b.co', password: '' }, 'passwordRequired'],
  ])('%j fails with %s', (value, message) => expect(firstError(value)).toBe(message));
});

it.each([
  ['Enmanuel O.', 'Enmanuel'],
  ['  Ana ', 'Ana'],
  ['', ''],
])('first name of %j is %j', (name, expected) => {
  expect(firstName({ id: 1, email: '', name })).toBe(expected);
});
