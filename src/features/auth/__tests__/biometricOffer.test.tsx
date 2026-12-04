import { act, renderHook } from '@testing-library/react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Alert } from 'react-native';

import { SIGNED_OUT, useBiometricStore, useSessionStore } from '@/entities/session';
import { i18n } from '@/shared/i18n';

import { createTestApi } from '../../../../test/createTestApi';
import { useBiometricOffer } from '../hooks/useBiometricOffer';

const USER = { id: 1, name: 'Enmanuel O.', email: 'usuario@bancoxyz.com' };
const local = jest.mocked(LocalAuthentication);
const enabledFor = () => useBiometricStore.getState().enabledFor;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  useSessionStore.setState({ ...SIGNED_OUT, user: USER });
  useBiometricStore.setState({ enabledFor: null, wasOffered: false });
  local.getEnrolledLevelAsync.mockResolvedValue(3);
  local.authenticateAsync.mockResolvedValue({ success: true });
});
afterEach(() => {
  local.getEnrolledLevelAsync.mockResolvedValue(0);
  jest.restoreAllMocks();
});

describe('the offer after login', () => {
  async function signIn() {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    const { api, wrapper } = createTestApi();
    api.session.start('token');
    await renderHook(useBiometricOffer, { wrapper });
    const [, , buttons] = alert.mock.calls[0] ?? [];
    return { alert, accept: () => act(async () => buttons?.[1]?.onPress?.()) };
  }

  it('turns it on when accepted', async () => {
    const { alert, accept } = await signIn();
    expect(alert).toHaveBeenCalledWith('¿Usar Face ID?', expect.any(String), expect.any(Array));
    await accept();
    expect(enabledFor()).toBe(1);
    expect(alert).toHaveBeenCalledTimes(1);
  });

  it('explains a failure', async () => {
    local.authenticateAsync.mockResolvedValue({ success: false, error: 'lockout' });
    const { alert, accept } = await signIn();
    await accept();
    expect(alert).toHaveBeenLastCalledWith(expect.stringMatching(/No pudimos activar/));
  });

  it('is made once', async () => {
    await signIn();
    const { alert } = await signIn();
    expect(alert).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['it is on', 1, 3],
    ['the device cannot', null, 0],
  ])('is not made when %s', async (_, enabled, level) => {
    useBiometricStore.setState({ enabledFor: enabled });
    local.getEnrolledLevelAsync.mockResolvedValue(level);
    const { alert } = await signIn();
    expect(alert).not.toHaveBeenCalled();
    expect(useBiometricStore.getState().wasOffered).toBe(false);
  });
});
