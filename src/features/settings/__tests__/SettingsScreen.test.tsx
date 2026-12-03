import { fireEvent, render, screen } from '@testing-library/react-native';
import { Platform } from 'react-native';

import { useSessionStore } from '@/features/auth';
import { i18n } from '@/shared/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';

import { createTestApi } from '../../../../test/createTestApi';
import { SettingsScreen } from '../components/SettingsScreen';

const ios = Platform.OS;

beforeEach(async () => {
  usePreferences.setState(DEFAULT_PREFERENCES);
  await i18n.changeLanguage('es');
  useSessionStore.setState({
    user: { id: 1, name: 'Enmanuel O.', email: 'usuario@bancoxyz.com' },
  });
});
afterEach(() => {
  Platform.OS = ios;
});

async function setUp() {
  const { api, server, wrapper } = createTestApi();
  api.session.start(await server.token());
  await render(<SettingsScreen />, { wrapper });
  return { api };
}

describe.each(['ios', 'android'] as const)('on %s', (os) => {
  beforeEach(() => {
    Platform.OS = os;
  });

  it('shows who is signed in', async () => {
    await setUp();
    expect(screen.getByText('Enmanuel')).toBeOnTheScreen();
    expect(screen.getByText('usuario@bancoxyz.com')).toBeOnTheScreen();
  });

  it('signs out', async () => {
    const { api } = await setUp();
    await fireEvent.press(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(api.session.token()).toBeNull();
  });
});
