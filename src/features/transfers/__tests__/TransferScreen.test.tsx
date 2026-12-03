import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Platform } from 'react-native';

import { useTransfers } from '@/features/movements';
import { ApiError } from '@/shared/api';
import { i18n } from '@/shared/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';

import { createTestApi } from '../../../../test/createTestApi';
import { freezeDate } from '../../../../test/freezeDate';
import { TransferScreen } from '../components/TransferScreen';

jest.mock('expo-router', () => ({
  router: { back: jest.fn(), dismissTo: jest.fn(), navigate: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: jest.fn(() => ({})),
}));

// The native picker is checked elsewhere: here it only picks a day.
jest.mock('@/shared/ui/DateField', () => {
  const { Pressable } = jest.requireActual('react-native');
  return {
    DateField: ({
      label,
      max,
      onChange,
    }: {
      label: string;
      max: string;
      onChange: (d: string) => void;
    }) => (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => onChange(max)}
      />
    ),
  };
});

// Expo UI's control is native: buttons stand in for its segments.
jest.mock('@/shared/ui/SegmentedControl', () => {
  const { Pressable } = jest.requireActual('react-native');
  return {
    SegmentedControl: ({
      options,
      onChange,
    }: {
      options: { value: string; label: string }[];
      onChange: (v: string) => void;
    }) =>
      options.map(({ value, label }) => (
        <Pressable
          key={value}
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => onChange(value)}
        />
      )),
  };
});

const ios = Platform.OS;

beforeEach(async () => {
  freezeDate();
  jest.mocked(useLocalSearchParams).mockReturnValue({});
  usePreferences.setState(DEFAULT_PREFERENCES);
  await i18n.changeLanguage('es');
});
afterEach(() => {
  Platform.OS = ios;
  jest.restoreAllMocks();
});

/** The list is loaded before the form opens, as it is in the app. */
function Warm({ children }: { children: React.ReactNode }) {
  return useTransfers().data ? children : null;
}

async function setUp() {
  const { api, server, wrapper } = createTestApi();
  api.session.start(await server.token());
  const request = jest.spyOn(api.http, 'request');
  await render(
    <Warm>
      <TransferScreen />
    </Warm>,
    { wrapper },
  );
  await screen.findByText('Disponible: US$ 12.480,50');
  await screen.findByRole('button', { name: 'María González' });
  const posts = () =>
    request.mock.calls.flatMap(([{ method, body }]) => (method === 'POST' ? [body] : []));
  return { posts, request };
}

const press = async (name: string) => fireEvent.press(await screen.findByRole('button', { name }));
const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);

describe.each(['ios', 'android'] as const)('on %s', (os) => {
  const document = os === 'ios' ? 'Documento' : 'Documento del destinatario';
  beforeEach(() => {
    Platform.OS = os;
  });

  it('transfers now', async () => {
    const { posts } = await setUp();
    await type('Monto', '35000');
    await type(document, '05234187608');
    await press('Transferir ahora');
    expect(
      await screen.findByRole('header', { name: 'Transferencia realizada' }),
    ).toBeOnTheScreen();
    expect(screen.getByText('US$ 350,00')).toBeOnTheScreen();
    expect(screen.getByText('para Joana Silva')).toBeOnTheScreen();
    expect(screen.getByLabelText('Estado: Realizada')).toBeOnTheScreen();
    expect(posts()).toEqual([
      expect.objectContaining({ value: 350, currency: 'USD', payeerDocument: '05234187608' }),
    ]);
    await press('Volver al inicio');
    await press('Ver movimientos');
    expect(jest.mocked(router.dismissTo).mock.calls).toEqual([['/'], ['/movements']]);
  });

  it('schedules for a recent recipient, above the balance', async () => {
    const { posts } = await setUp();
    await type('Monto', '9999999');
    await press('María González');
    expect(screen.getByRole('button', { name: 'María González' })).toBeSelected();
    await press('Programar');
    await press(os === 'ios' ? 'Fecha' : 'Fecha de transferencia');
    expect(screen.getByText(/^Se debitará de tu cuenta el /)).toBeOnTheScreen();
    await press('Programar transferencia');
    expect(await screen.findByText('Transferencia programada')).toBeOnTheScreen();
    expect(screen.getByLabelText('Estado: Programada')).toBeOnTheScreen();
    expect(posts()).toHaveLength(1);
  });
});

it('asks for what is missing, and checks again as it is filled in', async () => {
  const { posts } = await setUp();
  await press('Programar');
  await press('Programar transferencia');
  expect(await screen.findByText('Ingresa un monto.')).toBeOnTheScreen();
  expect(screen.getByText('Ingresa un documento válido.')).toBeOnTheScreen();
  expect(screen.getByText('Elige una fecha.')).toBeOnTheScreen();
  await type('Monto', '100');
  await waitFor(() => expect(screen.queryByText('Ingresa un monto.')).not.toBeOnTheScreen());
  expect(posts()).toEqual([]);
});

it('limits it to the balance in any currency, but only now', async () => {
  const { posts } = await setUp();
  await press('BRL');
  expect(screen.getByText('Disponible: R$ 69.759,23')).toBeOnTheScreen();
  await type('Monto', '7000000');
  await press('Pedro Alves');
  await press('Transferir ahora');
  expect(await screen.findByText('No tienes saldo suficiente.')).toBeOnTheScreen();
  await press('Programar');
  await waitFor(() =>
    expect(screen.queryByText('No tienes saldo suficiente.')).not.toBeOnTheScreen(),
  );
  expect(posts()).toEqual([]);
});

it('keeps the digits when the currency changes', async () => {
  await setUp();
  await type('Monto', '12345');
  await press('UYU');
  expect(screen.getByLabelText('Monto').props.value).toBe('$U 123,45');
});

it('starts in the preferred currency', async () => {
  usePreferences.setState({ currency: 'USD' });
  await setUp();
  await type('Monto', '1');
  expect(screen.getByLabelText('Monto').props.value).toBe('US$ 0,01');
});

it('explains an unknown recipient, and forgets it once it changes', async () => {
  await setUp();
  await type('Monto', '100');
  await type('Documento', '11144477735');
  await press('Transferir ahora');
  expect(await screen.findByText('No encontramos a este destinatario.')).toBeOnTheScreen();
  await press('Pedro Alves');
  expect(screen.queryByText('No encontramos a este destinatario.')).not.toBeOnTheScreen();
});

it('warns when the outcome is not known, without sending again', async () => {
  const { posts } = await setUp();
  await type('Monto', '151515');
  await press('Pedro Alves');
  await press('Transferir ahora');
  expect(
    await screen.findByText(
      'No pudimos confirmar la transferencia. Revisa tus movimientos antes de intentarlo de nuevo.',
    ),
  ).toBeOnTheScreen();
  expect(posts()).toHaveLength(1);
  await press('Ver movimientos');
  expect(router.dismissTo).toHaveBeenCalledWith('/movements');
});

it('says when it was rejected', async () => {
  const { request } = await setUp();
  await type('Monto', '100');
  await press('Pedro Alves');
  request.mockRejectedValueOnce(new ApiError('http', { status: 400, code: 'invalid_data' }));
  await press('Transferir ahora');
  expect(
    await screen.findByText('No se pudo hacer la transferencia. Revisa los datos.'),
  ).toBeOnTheScreen();
});

it('sends once, however many times it is pressed, and stays until it is done', async () => {
  const { posts, request } = await setUp();
  await type('Monto', '100');
  await press('Pedro Alves');
  let answer: (value: unknown) => void = () => undefined;
  request.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve as never)));
  const submit = screen.getByRole('button', { name: 'Transferir ahora' });
  await fireEvent.press(submit);
  await fireEvent.press(submit);
  await waitFor(() => expect(posts()).toHaveLength(1));
  await press('Cancelar');
  expect(router.back).not.toHaveBeenCalled();
  answer({ status: 'success' });
  expect(await screen.findByText('Transferencia realizada')).toBeOnTheScreen();
  expect(posts()).toHaveLength(1);
});

it('can be cancelled', async () => {
  await setUp();
  await press('Cancelar');
  expect(router.back).toHaveBeenCalledTimes(1);
});

it('fills in the recipient of an earlier transfer', async () => {
  // The last one seeded is scheduled for Carlos Méndez.
  jest.mocked(useLocalSearchParams).mockReturnValue({ from: '60' });
  await setUp();
  expect(screen.getByLabelText('Documento').props.value).toBe('903.415.667-21');
  expect(screen.getByRole('button', { name: 'Carlos Méndez' })).toBeSelected();
});

it('starts empty from a transfer that is not there', async () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ from: '999' });
  await setUp();
  expect(screen.getByLabelText('Documento').props.value).toBe('');
});
