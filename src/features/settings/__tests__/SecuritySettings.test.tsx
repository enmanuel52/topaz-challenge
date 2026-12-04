import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

import { SIGNED_OUT, useBiometricStore, useSessionStore } from '@/entities/session';
import { i18n } from '@/shared/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';

import { createTestApi } from '../../../../test/createTestApi';
import { vault } from '../../../../test/vault';
import { SecuritySettings } from '../components/SecuritySettings';

// The native control, as one that can be pressed.
jest.mock('@/shared/ui/Switch', () => {
  const { Switch } = jest.requireActual('react-native');
  return {
    Switch: ({ label, value, onChange }: Record<string, unknown>) => (
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} />
    ),
  };
});

const USER = { id: 1, name: 'Enmanuel O.', email: 'usuario@bancoxyz.com' };
const local = jest.mocked(LocalAuthentication);
const ios = Platform.OS;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  await vault.clear();
  usePreferences.setState(DEFAULT_PREFERENCES);
  useSessionStore.setState({ ...SIGNED_OUT, user: USER });
  useBiometricStore.setState({ enabledFor: null, wasOffered: false });
  local.getEnrolledLevelAsync.mockResolvedValue(3);
  local.authenticateAsync.mockResolvedValue({ success: true });
});
afterEach(() => {
  Platform.OS = ios;
  local.getEnrolledLevelAsync.mockResolvedValue(0);
  jest.restoreAllMocks();
});

async function setUp() {
  const { api, wrapper } = createTestApi();
  api.session.start('token');
  await render(<SecuritySettings />, { wrapper });
  return api;
}

const toggle = () => screen.findByLabelText('Desbloquear con Face ID');
const enabledFor = () => useBiometricStore.getState().enabledFor;

it('turns biometric unlock on and off', async () => {
  await setUp();
  await fireEvent(await toggle(), 'valueChange', true);
  expect(vault.read()).toEqual({ token: 'token', user: USER });
  expect(enabledFor()).toBe(1);
  expect((await toggle()).props.value).toBe(true);

  await fireEvent(await toggle(), 'valueChange', false);
  expect(vault.read()).toBeNull();
  expect(enabledFor()).toBeNull();
  expect((await toggle()).props.value).toBe(false);
});

it.each([
  ['user_cancel', false],
  ['authentication_failed', true],
] as const)('stays off after %s', async (error, isExplained) => {
  local.authenticateAsync.mockResolvedValue({ success: false, error });
  await setUp();
  await fireEvent(await toggle(), 'valueChange', true);
  expect(enabledFor()).toBeNull();
  expect(vault.read()).toBeNull();
  expect((await toggle()).props.value).toBe(false);
  expect(Boolean(screen.queryByText(/No pudimos activar/))).toBe(isExplained);
});

it('stores nothing if the session ended during the check', async () => {
  let finish: (result: { success: true }) => void = () => undefined;
  local.authenticateAsync.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  const api = await setUp();
  await fireEvent(await toggle(), 'valueChange', true);
  await act(async () => {
    api.session.end('logout');
    finish({ success: true });
  });
  expect(vault.read()).toBeNull();
  expect(enabledFor()).toBeNull();
});

it('explains when the session cannot be stored', async () => {
  jest.spyOn(vault, 'save').mockRejectedValueOnce(new Error('full'));
  await setUp();
  await fireEvent(await toggle(), 'valueChange', true);
  expect(await screen.findByText(/No pudimos activar/)).toBeOnTheScreen();
  expect(enabledFor()).toBeNull();
});

it('is not offered on a device without biometrics', async () => {
  local.getEnrolledLevelAsync.mockResolvedValue(0);
  await setUp();
  expect(await screen.findByRole('button', { name: 'Bloqueo automático' })).toBeOnTheScreen();
  expect(screen.queryByLabelText('Desbloquear con Face ID')).not.toBeOnTheScreen();
});

it.each(['ios', 'android'] as const)('chooses when to lock on %s', async (os) => {
  Platform.OS = os;
  await setUp();
  const row = screen.getByRole('button', { name: 'Bloqueo automático' });
  expect(row).toHaveAccessibilityValue({ text: 'Inmediato' });
  await fireEvent.press(row);
  await fireEvent.press(screen.getByRole('radio', { name: 'Después de 5 minutos' }));
  expect(usePreferences.getState().autoLockMinutes).toBe(5);
  expect(row).toHaveAccessibilityValue({ text: 'Después de 5 minutos' });
  await fireEvent.press(row);
  expect(screen.queryByRole('radio')).not.toBeOnTheScreen();
});
