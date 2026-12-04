import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';

import {
  disableBiometrics,
  enableBiometrics,
  restoreSession,
  SIGNED_OUT,
  useSessionStore,
} from '@/entities/session';
import { i18n } from '@/shared/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';

import { freezeDate } from '../../test/freezeDate';

beforeEach(async () => {
  freezeDate();
  usePreferences.setState(DEFAULT_PREFERENCES);
  await i18n.changeLanguage('es');
  useSessionStore.setState(SIGNED_OUT);
});

const title = () => screen.findByRole('header', { name: 'Iniciar sesión' });

async function signIn() {
  await fireEvent.changeText(await screen.findByLabelText('Correo'), 'usuario@bancoxyz.com');
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'BancoXYZ2026');
  await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));
  await screen.findByRole('header', { name: 'Enmanuel' });
}

it('asks for a login first', async () => {
  await renderRouter('./src/app');
  expect(await title()).toBeOnTheScreen();
});

it('does not open a protected route from a link', async () => {
  await renderRouter('./src/app', { initialUrl: '/settings' });
  expect(await title()).toBeOnTheScreen();
  expect(screen.queryByText('Cerrar sesión')).not.toBeOnTheScreen();
});

it('goes in after the login, and out after signing out', async () => {
  await renderRouter('./src/app');
  await signIn();
  expect(screen.queryByText('Iniciar sesión')).not.toBeOnTheScreen();
  await act(() => router.navigate('/login'));
  expect(screen.queryByText('Iniciar sesión')).not.toBeOnTheScreen();
  await act(() => router.navigate('/settings'));
  await fireEvent.press(await screen.findByRole('button', { name: 'Cerrar sesión' }));
  expect(await title()).toBeOnTheScreen();
  expect(screen.getByLabelText('Contraseña').props.value).toBe('');
});

it('opens locked when there is a stored session', async () => {
  const user = { id: 1, name: 'Enmanuel O.', email: 'usuario@bancoxyz.com' };
  await enableBiometrics({ token: 'secret', user });
  restoreSession();
  await renderRouter('./src/app', { initialUrl: '/settings' });
  expect(await screen.findByRole('header', { name: 'BancoXYZ está bloqueado' })).toBeOnTheScreen();
  expect(screen.queryByText('Cerrar sesión')).not.toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Ingresar con contraseña' }));
  expect(await title()).toBeOnTheScreen();
  disableBiometrics();
});

it('shows what was chosen in settings on the other screens', async () => {
  await renderRouter('./src/app');
  await signIn();
  expect(await screen.findByText('US$\u00a012.480,50')).toBeOnTheScreen();
  await act(() => router.navigate('/settings'));
  await fireEvent.press(await screen.findByRole('radio', { name: 'Real (BRL)' }));
  await fireEvent.press(screen.getByRole('radio', { name: 'English' }));
  await act(() => router.navigate('/'));
  expect(await screen.findByText('Available balance')).toBeOnTheScreen();
  expect(screen.getByText('R$69,759.23')).toBeOnTheScreen();
  await act(() => useSessionStore.setState({ user: null }));
});

it('transfers from home and returns to a lower balance', async () => {
  await renderRouter('./src/app');
  await signIn();
  await screen.findByText('US$\u00a012.480,50');
  await fireEvent.press(screen.getByRole('button', { name: 'Transferir' }));
  await fireEvent.changeText(await screen.findByLabelText('Monto'), '10050');
  await fireEvent.press(screen.getByRole('button', { name: 'María González' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Transferir ahora' }));
  expect(await screen.findByText('Transferencia realizada')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Volver al inicio' }));
  expect(await screen.findByText('US$\u00a012.380,00')).toBeOnTheScreen();
  expect(screen.queryByText('Transferencia realizada')).not.toBeOnTheScreen();
  await act(() => useSessionStore.setState({ user: null }));
});
