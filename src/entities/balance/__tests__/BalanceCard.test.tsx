import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Platform, Text } from 'react-native';

import { ApiError } from '@/shared/api';
import { i18n } from '@/shared/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';

import { createTestApi } from '../../../../test/createTestApi';
import { BalanceCard } from '../components/BalanceCard';

beforeEach(async () => {
  usePreferences.setState({ ...DEFAULT_PREFERENCES, language: 'es' });
  await i18n.changeLanguage('es');
});

async function setUp() {
  const { api, server, wrapper } = createTestApi();
  api.session.start(await server.token());
  const request = jest.spyOn(api.http, 'request');
  return { request, show: () => render(<BalanceCard />, { wrapper }) };
}

/** Formatted amounts use no-break spaces. */
const amount = (text: string) => text.replace(/ /g, ' ');

it('shows the balance in dollars by default', async () => {
  const { show } = await setUp();
  await show();
  expect(screen.getByRole('progressbar')).toBeOnTheScreen();
  expect(await screen.findByText(amount('US$ 12.480,50'))).toBeOnTheScreen();
});

it.each([
  ['BRL', 'R$ 69.759,23'],
  ['UYU', '$U 509.673,23'],
] as const)('converts it to %s', async (currency, text) => {
  usePreferences.setState({ currency });
  const { show } = await setUp();
  await show();
  expect(await screen.findByText(amount(text))).toBeOnTheScreen();
});

it('formats it as the language does', async () => {
  await i18n.changeLanguage('en');
  const { show } = await setUp();
  await show();
  expect(await screen.findByText('US$12,480.50')).toBeOnTheScreen();
});

it('hides the balance, remembers it and does not read it aloud', async () => {
  const { show } = await setUp();
  await show();
  const text = amount('US$ 12.480,50');
  await screen.findByText(text);
  await fireEvent.press(screen.getByRole('button', { name: 'Ocultar saldo' }));
  expect(screen.queryByText(text)).not.toBeOnTheScreen();
  expect(screen.getByLabelText('Saldo oculto')).toBeOnTheScreen();
  expect(usePreferences.getState().isBalanceHidden).toBe(true);
  await fireEvent.press(screen.getByRole('button', { name: 'Mostrar saldo' }));
  expect(screen.getByText(text)).toBeOnTheScreen();
});

it('offers to try again after an error', async () => {
  const { request, show } = await setUp();
  request.mockRejectedValueOnce(new ApiError('http', { status: 400 }));
  await show();
  expect(await screen.findByText('No pudimos cargar el saldo.')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText(amount('US$ 12.480,50'))).toBeOnTheScreen();
});

it('keeps the last balance on screen when a refresh fails', async () => {
  const { api, server, wrapper } = createTestApi();
  api.session.start(await server.token());
  await render(
    <BalanceCard>
      <Text>Acciones</Text>
    </BalanceCard>,
    { wrapper },
  );
  await screen.findByText(amount('US$ 12.480,50'));
  jest.spyOn(api.http, 'request').mockRejectedValue(new ApiError('http', { status: 400 }));
  await act(() => api.queryClient.refetchQueries());
  expect(screen.getByText(amount('US$ 12.480,50'))).toBeOnTheScreen();
  expect(screen.getByText('Acciones')).toBeOnTheScreen();
});

it('names the currency on Android', async () => {
  const platform = Platform.OS;
  Platform.OS = 'android';
  try {
    usePreferences.setState({ currency: 'UYU' });
    const { show } = await setUp();
    await show();
    expect(screen.getByText('UYU')).toBeOnTheScreen();
  } finally {
    Platform.OS = platform;
  }
});
