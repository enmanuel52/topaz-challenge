import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Platform } from 'react-native';

import { ApiError } from '@/shared/api';
import { parseIsoDate } from '@/shared/dates';
import { i18n } from '@/shared/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';

import { createTestApi } from '../../../../test/createTestApi';
import { freezeDate } from '../../../../test/freezeDate';
import { MovementsScreen } from '../components/MovementsScreen';
import { useFilterStore } from '../model/filterStore';

const ios = Platform.OS;

beforeEach(async () => {
  freezeDate();
  useFilterStore.getState().reset();
  usePreferences.setState(DEFAULT_PREFERENCES);
  await i18n.changeLanguage('es');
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
  return { real, request, show: () => render(<MovementsScreen />, { wrapper }) };
}

const amount = (text: string) => text.replace(/ /g, ' ');

it.each(['ios', 'android'] as const)('groups by day on %s, scheduled first', async (os) => {
  Platform.OS = os;
  const { show } = await setUp();
  await show();
  expect(await screen.findByText('Programada · 15 dic')).toBeOnTheScreen();
  const headers = screen.getAllByRole('header').map((header) => header.props.children);
  expect(headers.slice(0, 5)).toEqual([
    'Movimientos',
    'Programada · 15 dic',
    'Programada · 23 dic',
    'Hoy',
    '2 dic 2026',
  ]);
  expect(screen.getAllByText('Doc. 052.•••.•••-08')[0]).toBeOnTheScreen();
  expect(screen.getByLabelText(`María González, Hoy, ${amount('− US$ 350,00')}`)).toBeOnTheScreen();
});

it('opens a transfer from its row', async () => {
  jest.spyOn(router, 'navigate').mockImplementation(() => undefined);
  const { show } = await setUp();
  await show();
  await fireEvent.press(
    await screen.findByLabelText(`María González, Hoy, ${amount('− US$ 350,00')}`),
  );
  expect(router.navigate).toHaveBeenCalledWith(expect.stringMatching(/^\/transfer\/\d+$/));
});

it('adds the year to a day scheduled for another one', async () => {
  const { request, show } = await setUp();
  request.mockImplementation(async ({ schema }) =>
    schema.parse([
      {
        id: 1,
        value: 1,
        date: '2027-01-05',
        currency: 'USD',
        payeer: { document: '05234187608', name: 'Joana Silva' },
      },
    ]),
  );
  await show();
  expect(await screen.findByText('Programada · 5 ene 2027')).toBeOnTheScreen();
});

it('says so when there is nothing', async () => {
  const { request, show } = await setUp();
  request.mockImplementation(async ({ schema }) => schema.parse([]));
  await show();
  expect(await screen.findByText('Todavía no hay movimientos')).toBeOnTheScreen();
});

it('offers to try again after an error', async () => {
  const { real, request, show } = await setUp();
  request.mockRejectedValueOnce(new ApiError('http', { status: 400 }));
  await show();
  expect(await screen.findByText('Algo salió mal')).toBeOnTheScreen();
  request.mockImplementation(real);
  await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText('María González')).toBeOnTheScreen();
});

it('refreshes when pulled down', async () => {
  const { request, show } = await setUp();
  await show();
  await screen.findByText('María González');
  request.mockClear();
  const control = () => screen.getByTestId('movements').props.refreshControl.props;
  await act(() => control().onRefresh());
  await waitFor(() => expect(control().refreshing).toBe(false));
  expect(request).toHaveBeenCalledTimes(1);
});

it('searches by name, without accents', async () => {
  const { show } = await setUp();
  await show();
  await screen.findByText('María González');
  await fireEvent.changeText(screen.getByLabelText('Buscar por nombre'), 'lucia');
  await waitFor(() => expect(screen.queryByText('María González')).not.toBeOnTheScreen());
  expect(screen.getAllByText('Lucía Fernández')[0]).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Borrar' }));
  expect(await screen.findByText('María González')).toBeOnTheScreen();
});

it('offers to remove the filters when nothing matches', async () => {
  const { show } = await setUp();
  await show();
  await screen.findByText('María González');
  await fireEvent.changeText(screen.getByLabelText('Buscar por nombre'), 'zzz');
  await fireEvent.press(await screen.findByRole('button', { name: 'Quitar filtros' }));
  expect(await screen.findByText('María González')).toBeOnTheScreen();
  expect(screen.getByLabelText('Buscar por nombre').props.value).toBe('');
});

describe('filter chips', () => {
  const day = parseIsoDate;
  const { apply } = useFilterStore.getState();

  it.each<[string | null, string | null, string]>([
    ['2026-12-01', '2026-12-15', '1 – 15 dic'],
    ['2026-11-20', '2026-12-15', '20 nov – 15 dic'],
    ['2025-12-20', '2026-01-15', '20 dic 2025 – 15 ene 2026'],
    ['2026-12-03', '2026-12-03', 'Hoy'],
    ['2026-12-02', '2026-12-02', '2 dic'],
    ['2025-12-02', '2025-12-02', '2 dic 2025'],
    ['2026-12-02', null, 'Desde 2 dic'],
    [null, '2026-12-02', 'Hasta 2 dic'],
  ])('%s to %s is %s', async (from, to, label) => {
    apply({ date: { from: from ? day(from) : null, to: to ? day(to) : null }, amount: null });
    const { show } = await setUp();
    await show();
    expect(screen.getByRole('button', { name: label })).toBeSelected();
  });

  it.each<[number | null, number | null, string]>([
    [null, 200_000, 'Hasta R$ 2.000,00'],
    [1_000, null, 'Desde R$ 10,00'],
    [1_000, 200_000, 'R$ 10,00 – R$ 2.000,00'],
  ])('%s to %s cents is %s', async (min, max, label) => {
    apply({ date: null, amount: { currency: 'BRL', min, max } });
    const { show } = await setUp();
    await show();
    const name = label.replace(/R\$ /g, 'R$ ');
    expect(screen.getByRole('button', { name })).toBeSelected();
  });

  it.each(['ios', 'android'] as const)('open the filters and remove them on %s', async (os) => {
    Platform.OS = os;
    const navigate = jest.spyOn(router, 'navigate').mockImplementation(() => undefined);
    apply({
      date: { from: day('2026-12-02'), to: day('2026-12-02') },
      amount: { currency: 'USD', min: 100_000, max: null },
    });
    const { show } = await setUp();
    await show();
    expect(await screen.findByText('Pedro Alves')).toBeOnTheScreen();
    expect(screen.queryByText('Carlos Méndez')).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Filtros' }));
    await fireEvent.press(screen.getByRole('button', { name: '2 dic' }));
    expect(navigate.mock.calls).toEqual([['/filters'], ['/filters']]);
    await fireEvent.press(screen.getByRole('button', { name: 'Quitar filtro de monto' }));
    expect(await screen.findByText('Carlos Méndez')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Quitar filtro de fecha' }));
    expect(await screen.findByText('María González')).toBeOnTheScreen();
  });
});
