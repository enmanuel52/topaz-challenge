import { fireEvent, render, screen } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { ApiError } from '@/shared/api';
import { addDays, parseIsoDate, today } from '@/shared/dates';
import { i18n } from '@/shared/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';

import { createTestApi } from '../../../../test/createTestApi';
import { TransferDetailScreen } from '../components/TransferDetailScreen';
import { TransferRow } from '../components/TransferRow';
import { transferSchema } from '../model/transfer';

jest.mock('expo-router', () => ({
  router: { navigate: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));

const SENT = {
  id: 7,
  value: 1980,
  date: '2025-12-02',
  currency: 'BRL',
  payeer: { document: '27140872058', name: 'Pedro Alves' },
};
const SCHEDULED = { ...SENT, id: 8, date: addDays(today(), 5) };

beforeEach(async () => {
  usePreferences.setState(DEFAULT_PREFERENCES);
  await i18n.changeLanguage('es');
});

async function setUp(id: string) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ id });
  const { api, server, wrapper } = createTestApi();
  api.session.start(await server.token());
  const request = jest.spyOn(api.http, 'request');
  request.mockImplementation(async ({ schema }) => schema.parse([SENT, SCHEDULED]));
  return { request, show: () => render(<TransferDetailScreen />, { wrapper }) };
}

it('shows an executed transfer in the currency it was sent in', async () => {
  const { show } = await setUp('7');
  await show();
  expect(await screen.findByText('− R$ 1.980,00')).toBeOnTheScreen();
  expect(screen.getByRole('header', { name: 'Pedro Alves' })).toBeOnTheScreen();
  expect(screen.getByText('Realizada')).toBeOnTheScreen();
  expect(screen.getByLabelText('Documento: 271.408.720-58')).toBeOnTheScreen();
  expect(screen.getByLabelText('Fecha: 2 de diciembre de 2025')).toBeOnTheScreen();
  expect(screen.getByLabelText('Moneda: Real (BRL)')).toBeOnTheScreen();
});

it('marks a scheduled transfer, which has not left yet', async () => {
  const { show } = await setUp('8');
  await show();
  expect(await screen.findByText('Programada')).toBeOnTheScreen();
  expect(screen.getByText('R$ 1.980,00')).toBeOnTheScreen();
});

it('says so when there is no such transfer', async () => {
  const { show } = await setUp('99');
  await show();
  expect(await screen.findByText('No encontramos esta transferencia')).toBeOnTheScreen();
});

it('offers to try again after an error', async () => {
  const { request, show } = await setUp('7');
  request.mockRejectedValueOnce(new ApiError('http', { status: 400 }));
  await show();
  await fireEvent.press(await screen.findByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText('Pedro Alves')).toBeOnTheScreen();
});

it('is opened from a row', async () => {
  await render(
    <TransferRow transfer={transferSchema.parse(SENT)} today={parseIsoDate('2026-12-03')} />,
  );
  await fireEvent.press(screen.getByRole('button', { name: /^Pedro Alves/ }));
  expect(router.navigate).toHaveBeenCalledWith('/transfer/7');
});

it('starts another transfer to the same person', async () => {
  const { show } = await setUp('7');
  await show();
  await fireEvent.press(await screen.findByRole('button', { name: 'Transferir de nuevo' }));
  expect(router.navigate).toHaveBeenCalledWith({ pathname: '/transfer', params: { from: 7 } });
});
