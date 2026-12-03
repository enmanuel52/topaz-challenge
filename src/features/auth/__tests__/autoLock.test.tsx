import { focusManager } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useState } from 'react';
import { BackHandler, Platform, TextInput } from 'react-native';

import { i18n } from '@/shared/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';

import { createTestApi } from '../../../../test/createTestApi';
import { mockAppState } from '../../../../test/mockAppState';
import { LockOverlay } from '../components/LockOverlay';
import { LoginScreen } from '../components/LoginScreen';
import { useAutoLock } from '../hooks/useAutoLock';
import { useFocusRefetch } from '../hooks/useFocusRefetch';
import { useSessionSync } from '../hooks/useSessionSync';
import { mustLock } from '../model/autoLock';
import { useBiometricStore } from '../model/biometricStore';
import { SIGNED_OUT, useSessionStore } from '../model/sessionStore';
import { vault } from '../model/vault';

const USER = { id: 1, name: 'Enmanuel O.', email: 'usuario@bancoxyz.com' };
const local = jest.mocked(LocalAuthentication);
const ios = Platform.OS;
const NOW = 1_000_000;
let app: ReturnType<typeof mockAppState>;
let now: number;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  await vault.clear();
  usePreferences.setState(DEFAULT_PREFERENCES);
  useSessionStore.setState({ ...SIGNED_OUT, user: USER });
  useBiometricStore.setState({ enabledFor: null });
  app = mockAppState();
  now = NOW;
  jest.spyOn(Date, 'now').mockImplementation(() => now);
  local.getEnrolledLevelAsync.mockResolvedValue(3);
  local.authenticateAsync.mockResolvedValue({ success: false, error: 'user_cancel' });
});
afterEach(() => {
  Platform.OS = ios;
  local.getEnrolledLevelAsync.mockResolvedValue(0);
  jest.restoreAllMocks();
});

function Draft() {
  const [text, setText] = useState('');
  return <TextInput accessibilityLabel="Monto" value={text} onChangeText={setText} />;
}

function App() {
  useSessionSync();
  useAutoLock();
  useFocusRefetch();
  const user = useSessionStore((state) => state.user);
  return (
    <>
      {user ? <Draft key={user.id} /> : <LoginScreen />}
      <LockOverlay />
    </>
  );
}

async function setUp({ biometrics = true, minutes = 0 as 0 | 1 | 5 } = {}) {
  const { api, wrapper } = createTestApi();
  api.session.start('token');
  useSessionStore.setState({ hasStoredSession: biometrics });
  if (biometrics) useBiometricStore.setState({ enabledFor: 1 });
  usePreferences.setState({ autoLockMinutes: minutes });
  const view = await render(<App />, { wrapper });
  await fireEvent.changeText(screen.getByLabelText('Monto'), '10050');
  return { api, ...view };
}

async function leaveFor(ms: number) {
  await act(async () => app.change('background'));
  now += ms;
  await act(async () => app.change('active'));
}

const draft = () => screen.getByLabelText('Monto', { includeHiddenElements: true });
const isLocked = () => useSessionStore.getState().isLocked;

it.each([
  [0, 0, true],
  [59_999, 1, false],
  [60_000, 1, true],
  [299_999, 5, false],
  [300_000, 5, true],
  [-1, 5, true],
])('after %i ms with %i minutes: %s', (elapsed, minutes, expected) => {
  expect(mustLock(NOW, NOW + elapsed, minutes)).toBe(expected);
});

it('locks in the background, not when it returns', async () => {
  await setUp();
  await act(async () => app.change('inactive'));
  expect(isLocked()).toBe(false);
  await act(async () => app.change('background'));
  expect(isLocked()).toBe(true);
});

it('keeps what the user was doing under the lock', async () => {
  const { api } = await setUp();
  await leaveFor(1000);
  expect(await screen.findByText('BancoXYZ está bloqueado')).toBeOnTheScreen();
  local.authenticateAsync.mockResolvedValue({ success: true });
  await fireEvent.press(await screen.findByRole('button', { name: 'Desbloquear con Face ID' }));
  expect(screen.queryByText('BancoXYZ está bloqueado')).not.toBeOnTheScreen();
  expect(draft().props.value).toBe('10050');
  expect(api.session.token()).toBe('token');
});

it('waits the chosen time, counted from when the app was left', async () => {
  await setUp({ minutes: 1 });
  await leaveFor(59_000);
  await leaveFor(59_000);
  expect(isLocked()).toBe(false);
  await leaveFor(60_000);
  expect(isLocked()).toBe(true);
});

it('ends the session without biometrics, and says why', async () => {
  const { api } = await setUp({ biometrics: false });
  await leaveFor(1000);
  expect(api.session.token()).toBeNull();
  expect(isLocked()).toBe(false);
  expect(await screen.findByText(/se bloqueó por seguridad/)).toBeOnTheScreen();
});

it('does nothing at login', async () => {
  const { api } = await setUp({ biometrics: false });
  await act(async () => api.session.end('logout'));
  await leaveFor(1000);
  expect(useSessionStore.getState().endReason).toBe('logout');
});

async function signInAs(email: string) {
  await fireEvent.press(await screen.findByRole('button', { name: 'Ingresar con contraseña' }));
  await fireEvent.changeText(await screen.findByLabelText('Correo'), email);
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'BancoXYZ2026');
  await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));
}

it('keeps it for the same user with the password', async () => {
  await setUp();
  await leaveFor(1000);
  await signInAs(USER.email);
  expect(isLocked()).toBe(false);
  expect(draft().props.value).toBe('10050');
});

it('drops it for another user', async () => {
  useSessionStore.setState({ user: { ...USER, id: 2 } });
  await setUp();
  useBiometricStore.setState({ enabledFor: 2 });
  await leaveFor(1000);
  await signInAs(USER.email);
  expect(await screen.findByLabelText('Monto')).toHaveDisplayValue('');
  expect(useBiometricStore.getState().enabledFor).toBeNull();
});

it('is not closed with Android’s back button', async () => {
  Platform.OS = 'android';
  const exit = jest.spyOn(BackHandler, 'exitApp').mockImplementation(() => undefined as never);
  await setUp();
  await leaveFor(1000);
  await fireEvent(await screen.findByText('BancoXYZ está bloqueado'), 'requestClose');
  expect(exit).toHaveBeenCalled();
  expect(isLocked()).toBe(true);
});

it('refreshes data only in front and unlocked', async () => {
  const { unmount } = await setUp();
  await leaveFor(1000);
  expect(focusManager.isFocused()).toBe(false);
  await act(async () => useSessionStore.setState({ isLocked: false }));
  expect(focusManager.isFocused()).toBe(true);
  await act(async () => app.change('inactive'));
  expect(focusManager.isFocused()).toBe(false);
  await unmount();
  expect(app.listeners.size).toBe(0);
});
