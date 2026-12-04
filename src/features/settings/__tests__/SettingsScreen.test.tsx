import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, Platform } from 'react-native';

import { useSessionStore } from '@/entities/session';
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

  it('changes the language of the whole screen', async () => {
    await setUp();
    expect(screen.getByRole('radio', { name: 'Español' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Português (Brasil)' }));
    expect(usePreferences.getState().language).toBe('pt-BR');
    expect(await screen.findByRole('button', { name: 'Sair' })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Português (Brasil)' })).toBeChecked();
  });

  it('changes the currency', async () => {
    await setUp();
    expect(screen.getByRole('radio', { name: 'Dólar (USD)' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Peso uruguayo (UYU)' }));
    expect(usePreferences.getState().currency).toBe('UYU');
    expect(screen.getByRole('radio', { name: 'Peso uruguayo (UYU)' })).toBeChecked();
  });

  it('signs out', async () => {
    const { api } = await setUp();
    await fireEvent.press(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(api.session.token()).toBeNull();
  });
});

it.each([
  ['ios', 'Automático'],
  ['android', 'Sistema'],
] as const)('lists the themes when the text is large on %s', async (os, system) => {
  Platform.OS = os;
  const window = Dimensions.get('window');
  Dimensions.set({ window: { ...window, fontScale: 2 } });
  await setUp();
  expect(screen.getByRole('radio', { name: system })).toBeChecked();
  await fireEvent.press(screen.getByRole('radio', { name: 'Oscuro' }));
  expect(usePreferences.getState().theme).toBe('dark');
  await act(() => Dimensions.set({ window }));
});

it('changes the theme on iOS', async () => {
  await setUp();
  expect(screen.getByRole('radio', { name: 'Automático' })).toBeChecked();
  await fireEvent.press(screen.getByRole('radio', { name: 'Oscuro' }));
  expect(usePreferences.getState().theme).toBe('dark');
  expect(screen.getByRole('radio', { name: 'Oscuro' })).toBeChecked();
  expect(screen.getByRole('radio', { name: 'Automático' })).not.toBeChecked();
});
