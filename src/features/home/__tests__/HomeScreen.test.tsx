import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Platform } from 'react-native';

import { useSessionStore } from '@/entities/session';
import { ApiError } from '@/shared/api';
import { i18n } from '@/shared/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';

import { createTestApi } from '../../../../test/createTestApi';
import { freezeDate } from '../../../../test/freezeDate';
import { HomeScreen } from '../components/HomeScreen';
import { greetingAt } from '../model/greeting';

const ios = Platform.OS;

beforeEach(async () => {
  freezeDate();
  usePreferences.setState(DEFAULT_PREFERENCES);
  await i18n.changeLanguage('es');
  useSessionStore.setState({
    user: { id: 1, name: 'Enmanuel O.', email: 'usuario@bancoxyz.com' },
  });
  jest.spyOn(router, 'navigate').mockImplementation(() => undefined);
});
afterEach(() => {
  Platform.OS = ios;
  jest.restoreAllMocks();
});

async function setUp() {
  const { api, server, wrapper } = createTestApi();
  api.session.start(await server.token());
  const real = api.http.request;
  const request = jest.spyOn(api.http, 'request');
  return { real, request, show: () => render(<HomeScreen />, { wrapper }) };
}

const amount = (text: string) => text.replace(/ /g, ' ');
const rows = () =>
  screen.getAllByLabelText(/, (−|US\$|R\$|\$U)/).map((row) => row.props.accessibilityLabel);

it('shows the nearest scheduled transfer and the three latest', async () => {
  const { show } = await setUp();
  await show();
  expect(await screen.findByText('Programadas')).toBeOnTheScreen();
  expect(rows()).toEqual([
    `Joana Silva, 15 dic 2026 · Programada, ${amount('US$ 1.250,00')}`,
    `María González, Hoy, ${amount('− US$ 350,00')}`,
    `Pedro Alves, 2 dic 2026, ${amount('− US$ 1.980,00')}`,
    `Carlos Méndez, 2 dic 2026, ${amount('− US$ 420,00')}`,
  ]);
});

it('shows every amount in the preferred currency', async () => {
  usePreferences.setState({ currency: 'BRL' });
  const { show } = await setUp();
  await show();
  expect(await screen.findByText(amount('− R$ 1.956,31'))).toBeOnTheScreen();
  expect(screen.queryByText(/US\$/)).not.toBeOnTheScreen();
});

it('leaves out the scheduled section when there is nothing scheduled', async () => {
  const { request, show } = await setUp();
  request.mockImplementation(async ({ path, schema }) =>
    schema.parse(path === '/balance' ? { currency: 'USD', accountBalance: 1 } : []),
  );
  await show();
  expect(await screen.findByText('Todavía no hay movimientos')).toBeOnTheScreen();
  expect(screen.queryByText('Programadas')).not.toBeOnTheScreen();
});

it('keeps the balance when only the list fails, and tries the list again', async () => {
  const { real, request, show } = await setUp();
  let fail = true;
  request.mockImplementation((options) =>
    options.path === '/transferlist' && fail
      ? Promise.reject(new ApiError('http', { status: 400 }))
      : real(options),
  );
  await show();
  expect(await screen.findByText('Algo salió mal')).toBeOnTheScreen();
  expect(await screen.findByText(amount('US$ 12.480,50'))).toBeOnTheScreen();
  fail = false;
  await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText('María González')).toBeOnTheScreen();
});

it('refreshes both when pulled down', async () => {
  const { request, show } = await setUp();
  await show();
  await screen.findByText('María González');
  request.mockClear();
  const control = () => screen.getByTestId('home').props.refreshControl.props;
  await act(() => control().onRefresh());
  await waitFor(() => expect(control().refreshing).toBe(false));
  expect(request.mock.calls.map(([options]) => options.path).sort()).toEqual([
    '/balance',
    '/transferlist',
  ]);
});

it('greets and leads to the other screens on iOS', async () => {
  const { show } = await setUp();
  await show();
  expect(screen.getByText('Buenas tardes,')).toBeOnTheScreen();
  expect(screen.getByRole('header', { name: 'Enmanuel' })).toBeOnTheScreen();
  for (const name of ['Perfil y ajustes', 'Transferir', 'Movimientos', 'Ver todo']) {
    await fireEvent.press(await screen.findByRole('button', { name }));
  }
  expect(jest.mocked(router.navigate).mock.calls).toEqual([
    ['/settings'],
    ['/transfer'],
    ['/movements'],
    ['/movements'],
  ]);
});

it('opens a transfer from its row', async () => {
  const { show } = await setUp();
  await show();
  await fireEvent.press(await screen.findByRole('button', { name: /^Joana Silva, 15 dic 2026/ }));
  expect(router.navigate).toHaveBeenCalledWith(expect.stringMatching(/^\/transfer\/\d+$/));
});

it('has a top bar and a floating button on Android', async () => {
  Platform.OS = 'android';
  const { show } = await setUp();
  await show();
  expect(screen.getByRole('header', { name: 'Hola, Enmanuel' })).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Transferir' }));
  expect(router.navigate).toHaveBeenCalledWith('/transfer');
  expect(screen.queryByRole('button', { name: 'Movimientos' })).not.toBeOnTheScreen();
});

it('shows nothing while signing out', async () => {
  const { show } = await setUp();
  await show();
  await act(() => useSessionStore.setState({ user: null }));
  expect(screen.queryByText('Saldo disponible')).not.toBeOnTheScreen();
});

it.each([
  [4, 'evening'],
  [5, 'morning'],
  [11, 'morning'],
  [12, 'afternoon'],
  [19, 'afternoon'],
  [20, 'evening'],
])('at %i h the greeting is %s', (hour, greeting) => {
  expect(greetingAt(new Date(2026, 11, 3, hour))).toBe(greeting);
});
