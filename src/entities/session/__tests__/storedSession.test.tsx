import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { authenticate, biometricMethod } from '../model/biometrics';
import { useBiometricStore } from '../model/biometricStore';
import { SIGNED_OUT, useSessionStore } from '../model/sessionStore';
import { disableBiometrics, enableBiometrics, restoreSession } from '../model/storedSession';
import { vault } from '../model/vault';

const USER = { id: 1, name: 'Enmanuel O.', email: 'usuario@bancoxyz.com' };
const STORED = { token: 'secret', user: USER };
const ios = Platform.OS;

beforeEach(async () => {
  await vault.clear();
  useSessionStore.setState(SIGNED_OUT);
  useBiometricStore.setState({ enabledFor: null, wasOffered: false });
});
afterEach(() => {
  Platform.OS = ios;
});

describe('the vault', () => {
  it('keeps the session on this device only', async () => {
    await vault.save(STORED);
    expect(vault.read()).toEqual(STORED);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('session', JSON.stringify(STORED), {
      keychainAccessible: 'whenUnlockedThisDeviceOnly',
    });
  });

  it.each(['not json', '{}', '{"token":"","user":{}}'])('ignores %j', (value) => {
    jest.mocked(SecureStore.getItem).mockReturnValueOnce(value);
    expect(vault.read()).toBeNull();
  });

  it('is empty when it cannot be read', () => {
    jest.mocked(SecureStore.getItem).mockImplementationOnce(() => {
      throw new Error('unavailable');
    });
    expect(vault.read()).toBeNull();
  });

  it('makes changes in order, even after one fails', async () => {
    jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error('busy'));
    const cleared = vault.clear();
    const saved = vault.save(STORED);
    await expect(cleared).rejects.toThrow('busy');
    await saved;
    expect(vault.read()).toEqual(STORED);
  });
});

describe('at launch', () => {
  it('finds the session to unlock, without opening it', async () => {
    await enableBiometrics(STORED);
    useSessionStore.setState(SIGNED_OUT);
    restoreSession();
    expect(useSessionStore.getState()).toMatchObject({ user: null, hasStoredSession: true });
    expect(JSON.stringify(useSessionStore.getState())).not.toContain('secret');
  });

  it.each([
    ['from an earlier install', null],
    ['of someone else', 2],
  ])('deletes a session %s', async (_, enabledFor) => {
    await vault.save(STORED);
    useBiometricStore.setState({ enabledFor });
    restoreSession();
    expect(useSessionStore.getState().hasStoredSession).toBe(false);
    await vault.clear();
    expect(vault.read()).toBeNull();
  });
});

describe('turning biometrics off', () => {
  it('stays off when the user logs out while it is being stored', async () => {
    const enabled = enableBiometrics(STORED);
    disableBiometrics();
    await enabled;
    await vault.clear();
    expect(useBiometricStore.getState().enabledFor).toBeNull();
    expect(useSessionStore.getState().hasStoredSession).toBe(false);
  });

  it('turns off', async () => {
    await enableBiometrics(STORED);
    disableBiometrics();
    await vault.clear();
    expect(useSessionStore.getState().hasStoredSession).toBe(false);
    expect(useBiometricStore.getState().enabledFor).toBeNull();
  });
});

describe('the device', () => {
  const level = (value: number) =>
    jest.mocked(LocalAuthentication.getEnrolledLevelAsync).mockResolvedValueOnce(value);

  it.each([0, 1, 2])('level %i is not enough', async (value) => {
    level(value);
    expect(await biometricMethod()).toBeNull();
  });

  it.each([
    ['ios', [2], 'faceId'],
    ['ios', [1], 'touchId'],
    ['android', [1, 2], 'fingerprint'],
  ] as const)('on %s with %j it is %s', async (os, types, expected) => {
    Platform.OS = os;
    level(3);
    jest
      .mocked(LocalAuthentication.supportedAuthenticationTypesAsync)
      .mockResolvedValueOnce([...types]);
    expect(await biometricMethod()).toBe(expected);
  });

  it('has none when it cannot tell', async () => {
    jest
      .mocked(LocalAuthentication.getEnrolledLevelAsync)
      .mockRejectedValueOnce(new Error('unavailable'));
    expect(await biometricMethod()).toBeNull();
  });

  const prompt = { message: 'Desbloquear', cancelLabel: 'Cancelar' };

  it('accepts strong biometrics and not the PIN', async () => {
    jest.mocked(LocalAuthentication.authenticateAsync).mockResolvedValueOnce({ success: true });
    expect(await authenticate(prompt)).toBe('success');
    expect(LocalAuthentication.authenticateAsync).toHaveBeenCalledWith(
      expect.objectContaining({ disableDeviceFallback: true, biometricsSecurityLevel: 'strong' }),
    );
  });

  it.each([
    ['user_cancel', 'cancelled'],
    ['system_cancel', 'cancelled'],
    ['lockout', 'locked_out'],
    ['not_enrolled', 'unavailable'],
    ['authentication_failed', 'failed'],
  ] as const)('%s is %s', async (error, expected) => {
    jest
      .mocked(LocalAuthentication.authenticateAsync)
      .mockResolvedValueOnce({ success: false, error });
    expect(await authenticate(prompt)).toBe(expected);
  });

  it('fails when the prompt does', async () => {
    jest.mocked(LocalAuthentication.authenticateAsync).mockRejectedValueOnce(new Error('busy'));
    expect(await authenticate(prompt)).toBe('failed');
  });
});
