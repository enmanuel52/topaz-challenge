import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Platform } from 'react-native';

import { i18n } from '@/shared/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';
import { addDays, today } from '@/shared/dates';

import { createTestApi } from '../../../../test/createTestApi';
import { FiltersScreen } from '../components/FiltersScreen';
import { useFilterStore } from '../model/filterStore';

const ios = Platform.OS;
const TODAY = today();

function sent(id: number, name: string, date: string, value: number, currency = 'USD') {
  return { id, value, date, currency, payeer: { document: '05234187608', name } };
}

beforeEach(async () => {
  useFilterStore.getState().reset();
  usePreferences.setState(DEFAULT_PREFERENCES);
  await i18n.changeLanguage('es');
  jest.spyOn(router, 'back').mockImplementation(() => undefined);
});
afterEach(() => {
  Platform.OS = ios;
  jest.restoreAllMocks();
});

async function setUp() {
  const { api, server, wrapper } = createTestApi();
  api.session.start(await server.token());
  jest
    .spyOn(api.http, 'request')
    .mockImplementation(async ({ schema }) =>
      schema.parse([
        sent(1, 'María González', TODAY, 350),
        sent(2, 'Pedro Alves', addDays(TODAY, -3), 100, 'BRL'),
        sent(3, 'Ana Rodrigues', addDays(TODAY, -100), 2300),
      ]),
    );
  await render(<FiltersScreen />, { wrapper });
}

const button = (name: string) => screen.findByRole('button', { name });
const type = (label: string, digits: string) =>
  fireEvent.changeText(screen.getByLabelText(label), digits);

it('counts the results live and applies them', async () => {
  await setUp();
  expect(await button('Mostrar 3 resultados')).toBeOnTheScreen();
  await fireEvent.press(await button('Últimos 7 días'));
  expect(await button('Últimos 7 días')).toBeSelected();
  await fireEvent.press(await button('Mostrar 2 resultados'));
  expect(useFilterStore.getState().date).toEqual({ from: addDays(TODAY, -6), to: TODAY });
  expect(router.back).toHaveBeenCalledTimes(1);
});

it('changes nothing until applied', async () => {
  await setUp();
  await fireEvent.press(await button('Hoy'));
  expect(await button('Mostrar 1 resultado')).toBeOnTheScreen();
  expect(useFilterStore.getState().date).toBeNull();
});

it('counts with the search of the list', async () => {
  useFilterStore.getState().setSearch('ana');
  await setUp();
  expect(await button('Mostrar 1 resultado')).toBeOnTheScreen();
});

it('compares amounts across currencies', async () => {
  usePreferences.setState({ currency: 'BRL' });
  await setUp();
  await type('Mínimo', '10000');
  await type('Máximo', '200000');
  expect(screen.getByLabelText('Mínimo').props.value).toBe('R$ 100,00');
  await fireEvent.press(await button('Mostrar 2 resultados'));
  expect(useFilterStore.getState().amount).toEqual({ currency: 'BRL', min: 10_000, max: 200_000 });
});

it('does not apply a minimum above the maximum', async () => {
  await setUp();
  await type('Mínimo', '500');
  await type('Máximo', '100');
  expect(await screen.findByText('El mínimo no puede superar al máximo.')).toBeOnTheScreen();
  expect(await button('Aplicar')).toBeDisabled();
  await type('Máximo', '600');
  expect(screen.queryByText('El mínimo no puede superar al máximo.')).not.toBeOnTheScreen();
});

it.each(['ios', 'android'] as const)('resets what was applied before, on %s', async (os) => {
  Platform.OS = os;
  useFilterStore.getState().apply({
    date: { from: TODAY, to: TODAY },
    amount: { currency: 'UYU', min: 100, max: null },
  });
  await setUp();
  expect(screen.getByLabelText('Mínimo').props.value).toBe('$U 1,00');
  await fireEvent.press(await button('Restablecer'));
  await fireEvent.press(await button('Mostrar 3 resultados'));
  expect(useFilterStore.getState()).toMatchObject({ date: null, amount: null });
});

it('says when nothing matches', async () => {
  await setUp();
  await type('Mínimo', '99999999');
  expect(await button('Sin resultados')).toBeOnTheScreen();
});
