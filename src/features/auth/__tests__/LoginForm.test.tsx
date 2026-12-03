import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo, Alert, Platform } from 'react-native';

import { i18n } from '@/shared/i18n';
import { ApiError } from '@/shared/api';

import { createTestApi } from '../../../../test/createTestApi';
import { LoginForm } from '../components/LoginForm';
import { toLoginError } from '../model/loginError';
import { useSessionStore } from '../model/sessionStore';

const EMAIL = 'usuario@bancoxyz.com';
const PASSWORD = 'BancoXYZ2026';

beforeEach(async () => {
  await i18n.changeLanguage('es');
  useSessionStore.setState({ user: null, endReason: null });
});
afterEach(() => jest.restoreAllMocks());

async function setUp() {
  const { api, wrapper, server } = createTestApi();
  const request = jest.spyOn(api.http, 'request');
  await render(<LoginForm />, { wrapper });
  return { api, server, request };
}

const button = () => screen.getByRole('button', { name: /^Ingresar/ });

async function fill(email = EMAIL, password = PASSWORD) {
  await fireEvent.changeText(screen.getByLabelText('Correo'), email);
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), password);
}

async function signIn(email?: string, password?: string) {
  await fill(email, password);
  await fireEvent.press(button());
}

it('signs in', async () => {
  const { api } = await setUp();
  await signIn(` ${EMAIL} `);
  await waitFor(() => expect(useSessionStore.getState().user?.email).toBe(EMAIL));
  expect(api.session.token()).not.toBeNull();
});

it('signs in from the keyboard', async () => {
  await setUp();
  await fill();
  await fireEvent(screen.getByLabelText('Contraseña'), 'submitEditing');
  await waitFor(() => expect(useSessionStore.getState().user).not.toBeNull());
});

it('checks the fields before sending anything', async () => {
  const { request } = await setUp();
  await fireEvent.press(button());
  expect(await screen.findByText('Escribe tu correo.')).toBeOnTheScreen();
  expect(screen.getByText('Escribe tu contraseña.')).toBeOnTheScreen();
  await signIn('no-es-correo');
  expect(await screen.findByText('Escribe un correo válido.')).toBeOnTheScreen();
  expect(request).not.toHaveBeenCalled();
});

it('does not say which of the two was wrong, and tells screen readers', async () => {
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  await setUp();
  await signIn(EMAIL, 'wrong');
  const message = 'Correo o contraseña incorrectos. Inténtalo de nuevo.';
  expect(await screen.findByText(message)).toBeOnTheScreen();
  expect(announce).toHaveBeenCalledWith(message);
  await fill();
  expect(screen.queryByText(message)).not.toBeOnTheScreen();
});

it.each([
  ['offline@bancoxyz.com', 'No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.'],
  ['error@bancoxyz.com', 'Ocurrió un error inesperado. Inténtalo de nuevo.'],
])('explains the error of %s', async (email, message) => {
  await setUp();
  await signIn(email);
  expect(await screen.findByText(message)).toBeOnTheScreen();
});

it('sends once, however many times it is pressed', async () => {
  const { request } = await setUp();
  request.mockReturnValue(new Promise(() => undefined));
  await signIn();
  await waitFor(() => expect(button()).toBeBusy());
  await fireEvent.press(button());
  await fireEvent(screen.getByLabelText('Contraseña'), 'submitEditing');
  expect(request).toHaveBeenCalledTimes(1);
});

it('counts down while blocked, then allows another attempt', async () => {
  const realNow = Date.now;
  let offset = 0;
  jest.spyOn(Date, 'now').mockImplementation(() => realNow() + offset);
  const { request } = await setUp();
  request.mockRejectedValueOnce(new ApiError('http', { status: 429, retryAfterSeconds: 30 }));
  await signIn();
  const message = 'Demasiados intentos. Espera 30 segundos.';
  expect(await screen.findByText(message)).toBeOnTheScreen();
  expect(button()).toBeDisabled();
  offset = 10_000;
  expect(await screen.findByText(/^Ingresar en (20|19) s$/)).toBeOnTheScreen();
  expect(screen.getByText(message)).toBeOnTheScreen();
  await fireEvent(screen.getByLabelText('Contraseña'), 'submitEditing');
  expect(request).toHaveBeenCalledTimes(1);
  offset = 30_000;
  expect(await screen.findByText('Ingresar')).toBeOnTheScreen();
  expect(button()).toBeEnabled();
  expect(screen.queryByText(message)).not.toBeOnTheScreen();
});

it('is blocked by the server after five failures', async () => {
  const { server } = await setUp();
  for (let i = 0; i < 5; i++) await server.login('wrong');
  await signIn();
  expect(await screen.findByText(/^Demasiados intentos/)).toBeOnTheScreen();
  expect(useSessionStore.getState().user).toBeNull();
});

it('hides the password until asked', async () => {
  await setUp();
  const password = () => screen.getByLabelText('Contraseña');
  expect(password().props.secureTextEntry).toBe(true);
  await fireEvent.press(screen.getByRole('button', { name: 'Mostrar contraseña' }));
  expect(password().props.secureTextEntry).toBe(false);
  await fireEvent.press(screen.getByRole('button', { name: 'Ocultar contraseña' }));
  expect(password().props.secureTextEntry).toBe(true);
});

it('explains how to recover the password', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  await setUp();
  await fireEvent.press(screen.getByRole('button', { name: '¿Olvidaste tu contraseña?' }));
  expect(alert).toHaveBeenCalledWith('Recuperar contraseña', expect.any(String));
});

it('explains that the session ended, but not after signing out', async () => {
  useSessionStore.setState({ endReason: 'unauthorized' });
  await setUp();
  expect(screen.getByText('Tu sesión terminó. Ingresa de nuevo.')).toBeOnTheScreen();
  await act(() => useSessionStore.setState({ endReason: 'logout' }));
  expect(screen.queryByText('Tu sesión terminó. Ingresa de nuevo.')).not.toBeOnTheScreen();
});

it('uses the long label on Android', async () => {
  const platform = Platform.OS;
  Platform.OS = 'android';
  try {
    await setUp();
    expect(screen.getByLabelText('Correo electrónico')).toBeOnTheScreen();
  } finally {
    Platform.OS = platform;
  }
});

it('follows the language', async () => {
  await i18n.changeLanguage('pt-BR');
  await setUp();
  await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));
  expect(await screen.findByText('Digite sua senha.')).toBeOnTheScreen();
});

describe('toLoginError', () => {
  it.each([
    [new ApiError('timeout'), { kind: 'network' }],
    [new ApiError('http', { status: 429 }), { kind: 'blocked', seconds: 30 }],
    [new ApiError('http', { status: 400 }), { kind: 'unexpected' }],
    [new ApiError('invalid_response'), { kind: 'unexpected' }],
    [new Error('bug'), { kind: 'unexpected' }],
    [new ApiError('cancelled'), null],
  ])('%s', (error, expected) => expect(toLoginError(error)).toEqual(expected));
});
