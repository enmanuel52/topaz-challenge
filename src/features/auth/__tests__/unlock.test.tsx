import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { AppState, Platform, type AppStateStatus } from 'react-native';

import { i18n } from '@/shared/i18n';

import { createTestApi } from '../../../../test/createTestApi';
import { LoginForm } from '../components/LoginForm';
import { UnlockScreen } from '../components/UnlockScreen';
import { useBiometricStore } from '../model/biometricStore';
import { SIGNED_OUT, useSessionStore } from '../model/sessionStore';
import { enableBiometrics } from '../model/storedSession';
import { vault } from '../model/vault';

const USER = { id: 1, name: 'Enmanuel O.', email: 'usuario@bancoxyz.com' };
const local = jest.mocked(LocalAuthentication);
const ios = Platform.OS;
const appState = AppState.currentState;
let change: (state: AppStateStatus) => void;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  await vault.clear();
  useSessionStore.setState(SIGNED_OUT);
  await enableBiometrics({ token: 'secret', user: USER });

  const listeners = new Set<(state: AppStateStatus) => void>();
  AppState.currentState = 'active';
  change = (state) => {
    AppState.currentState = state;
    listeners.forEach((listener) => listener(state));
  };
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    listeners.add(listener as (state: AppStateStatus) => void);
    return { remove: () => listeners.delete(listener as (state: AppStateStatus) => void) };
  });
  local.getEnrolledLevelAsync.mockResolvedValue(3);
  local.authenticateAsync.mockResolvedValue({ success: false, error: 'user_cancel' });
});
afterEach(() => {
  Platform.OS = ios;
  AppState.currentState = appState;
  local.getEnrolledLevelAsync.mockResolvedValue(0);
  useBiometricStore.setState({ enabledFor: null });
  jest.restoreAllMocks();
});

async function show(element = <UnlockScreen />) {
  const { api, wrapper } = createTestApi();
  await render(element, { wrapper });
  return api;
}

const unlockButton = () => screen.findByRole('button', { name: /^Desbloquear con/ });
const prompts = () => local.authenticateAsync.mock.calls.length;

it.each([
  ['ios', 'Desbloquear con Face ID', 'Ingresar con contraseña'],
  ['android', 'Desbloquear con huella digital', 'Usar contraseña'],
] as const)('says how to unlock on %s', async (os, unlock, password) => {
  Platform.OS = os;
  await show();
  expect(await screen.findByRole('button', { name: unlock })).toBeOnTheScreen();
  expect(screen.getByRole('header', { name: 'BancoXYZ está bloqueado' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: password })).toBeOnTheScreen();
});

it('asks by itself and opens the stored session', async () => {
  local.authenticateAsync.mockResolvedValue({ success: true });
  const api = await show();
  await act(async () => undefined);
  expect(api.session.token()).toBe('secret');
  expect(useSessionStore.getState()).toMatchObject({ user: USER, isLocked: false });
});

it('opens nothing when cancelled, and does not insist', async () => {
  const api = await show();
  await unlockButton();
  await act(async () => change('inactive'));
  await act(async () => change('active'));
  expect(prompts()).toBe(1);
  expect(api.session.token()).toBeNull();
  expect(screen.queryByText(/No pudimos/)).not.toBeOnTheScreen();
});

it('asks again after returning from the background', async () => {
  await show();
  await unlockButton();
  await act(async () => change('background'));
  expect(prompts()).toBe(1);
  await act(async () => change('active'));
  expect(prompts()).toBe(2);
});

it('waits until the app is in front', async () => {
  AppState.currentState = 'background';
  await show();
  await unlockButton();
  expect(prompts()).toBe(0);
  await act(async () => change('active'));
  expect(prompts()).toBe(1);
});

it('shows one prompt at a time', async () => {
  let finish: (result: { success: true }) => void = () => undefined;
  local.authenticateAsync.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  await show();
  await fireEvent.press(await unlockButton());
  expect(prompts()).toBe(1);
  await act(async () => finish({ success: true }));
});

it.each([
  ['authentication_failed', /No pudimos verificar/],
  ['lockout', /Demasiados intentos/],
  ['not_enrolled', /no está disponible/],
] as const)('explains %s', async (error, message) => {
  local.authenticateAsync.mockResolvedValue({ success: false, error });
  await show();
  expect(await screen.findByText(message)).toBeOnTheScreen();
});

it('leaves only the password once biometrics are gone', async () => {
  local.getEnrolledLevelAsync.mockResolvedValue(0);
  await show();
  expect(await screen.findByText(/no está disponible/)).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: /^Desbloquear/ })).not.toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Ingresar con contraseña' }));
  expect(useSessionStore.getState().prefersPassword).toBe(true);
});

it('needs the password when the stored session cannot be read', async () => {
  await vault.clear();
  local.authenticateAsync.mockResolvedValue({ success: true });
  const api = await show();
  await act(async () => undefined);
  expect(api.session.token()).toBeNull();
  expect(useSessionStore.getState().hasStoredSession).toBe(false);
});

it('unlocks a session in use without touching it', async () => {
  useSessionStore.setState({ user: USER, isLocked: true });
  local.authenticateAsync.mockResolvedValue({ success: true });
  const api = await show();
  api.session.start('current');
  await act(async () => undefined);
  expect(useSessionStore.getState().isLocked).toBe(false);
  expect(api.session.token()).toBe('current');
});

describe('at login', () => {
  it('is another way in', async () => {
    const api = await show(<LoginForm />);
    const button = await screen.findByRole('button', { name: 'Ingresar con Face ID' });
    expect(prompts()).toBe(0);
    local.authenticateAsync.mockResolvedValue({ success: true });
    await fireEvent.press(button);
    expect(api.session.token()).toBe('secret');
  });

  it('explains a failure', async () => {
    local.authenticateAsync.mockResolvedValue({ success: false, error: 'lockout' });
    await show(<LoginForm />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Ingresar con Face ID' }));
    expect(await screen.findByText(/Demasiados intentos/)).toBeOnTheScreen();
  });

  it.each([
    ['nothing is stored', 3, false],
    ['the device has no biometrics', 0, true],
  ])('is not offered when %s', async (_, level, hasStoredSession) => {
    local.getEnrolledLevelAsync.mockResolvedValue(level);
    useSessionStore.setState({ hasStoredSession });
    await show(<LoginForm />);
    await act(async () => undefined);
    expect(screen.queryByRole('button', { name: /Face ID/ })).not.toBeOnTheScreen();
  });
});
