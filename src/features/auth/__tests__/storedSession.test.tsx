import { act, renderHook } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';

import {
  enableBiometrics,
  SIGNED_OUT,
  useBiometricStore,
  useSessionStore,
} from '@/entities/session';

import { createTestApi } from '../../../../test/createTestApi';
import { vault } from '../../../../test/vault';
import { useSessionSync } from '../hooks/useSessionSync';
import { useSignIn } from '../hooks/useSignIn';

const USER = { id: 1, name: 'Enmanuel O.', email: 'usuario@bancoxyz.com' };
const STORED = { token: 'secret', user: USER };

beforeEach(async () => {
  await vault.clear();
  useSessionStore.setState(SIGNED_OUT);
  useBiometricStore.setState({ enabledFor: null, wasOffered: false });
});

describe('with a session', () => {
  async function setUp() {
    const { api, wrapper } = createTestApi();
    const { result } = await renderHook(
      () => {
        useSessionSync();
        return useSignIn();
      },
      { wrapper },
    );
    const signIn = () => act(() => result.current({ email: USER.email, password: 'BancoXYZ2026' }));
    return { api, signIn };
  }

  it('stores nothing unless biometrics are on', async () => {
    const { signIn } = await setUp();
    await signIn();
    expect(vault.read()).toBeNull();
  });

  it('stores the token of a new login for the same user', async () => {
    useBiometricStore.setState({ enabledFor: 1 });
    const { api, signIn } = await setUp();
    await signIn();
    expect(vault.read()).toEqual({ token: api.session.token(), user: USER });
    expect(useSessionStore.getState().hasStoredSession).toBe(true);
  });

  it('turns biometrics off if it cannot be stored, and still logs in', async () => {
    useBiometricStore.setState({ enabledFor: 1 });
    const { signIn } = await setUp();
    jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error('full'));
    await signIn();
    expect(useSessionStore.getState()).toMatchObject({ user: USER, hasStoredSession: false });
    expect(useBiometricStore.getState().enabledFor).toBeNull();
  });

  it('deletes the one of another user', async () => {
    await enableBiometrics({ ...STORED, user: { ...USER, id: 2 } });
    const { signIn } = await setUp();
    await signIn();
    await vault.save(STORED).then(() => vault.clear());
    expect(useBiometricStore.getState().enabledFor).toBeNull();
    expect(useSessionStore.getState().hasStoredSession).toBe(false);
  });

  it('ends a locked session of another user before starting', async () => {
    const { api, signIn } = await setUp();
    api.session.start('other');
    useSessionStore.setState({ user: { ...USER, id: 2 }, isLocked: true });
    const users: unknown[] = [];
    const stop = useSessionStore.subscribe(({ user }) => users.push(user?.id ?? null));
    await signIn();
    stop();
    expect(users).toContain(null);
    expect(useSessionStore.getState()).toMatchObject({ user: USER, isLocked: false });
  });

  it('keeps a locked session of the same user', async () => {
    const { api, signIn } = await setUp();
    api.session.start('earlier');
    api.queryClient.setQueryData(['balance'], 1);
    useSessionStore.setState({ user: USER, isLocked: true });
    await signIn();
    expect(api.queryClient.getQueryData(['balance'])).toBe(1);
    expect(useSessionStore.getState().isLocked).toBe(false);
  });

  it.each([
    ['logout', null],
    ['unauthorized', 1],
  ] as const)('%s deletes the token', async (reason, enabledFor) => {
    useBiometricStore.setState({ enabledFor: 1 });
    const { api, signIn } = await setUp();
    await signIn();
    await act(async () => api.session.end(reason));
    expect(vault.read()).toBeNull();
    expect(useBiometricStore.getState().enabledFor).toBe(enabledFor);
    expect(useSessionStore.getState().hasStoredSession).toBe(false);
  });
});
