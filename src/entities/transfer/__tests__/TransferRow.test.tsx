import { fireEvent, render, screen } from '@testing-library/react-native';

import { parseIsoDate } from '@/shared/dates';
import { i18n } from '@/shared/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';

import { TransferRow } from '../components/TransferRow';
import { transferSchema } from '../model/transfer';

const transfer = transferSchema.parse({
  id: 7,
  value: 1980,
  date: '2026-12-02',
  currency: 'USD',
  payeer: { document: '27140872058', name: 'Pedro Alves' },
});
const today = parseIsoDate('2026-12-03');

beforeEach(async () => {
  usePreferences.setState(DEFAULT_PREFERENCES);
  await i18n.changeLanguage('es');
});

it('hands the transfer to whoever shows the row', async () => {
  const onPress = jest.fn();
  await render(<TransferRow transfer={transfer} today={today} onPress={onPress} />);
  await fireEvent.press(screen.getByRole('button', { name: /^Pedro Alves, 2 dic 2026/ }));
  expect(onPress).toHaveBeenCalledWith(transfer);
});

it('shows the masked document instead of the date when asked', async () => {
  await render(
    <TransferRow transfer={transfer} today={today} onPress={jest.fn()} detail="document" />,
  );
  expect(screen.getByText('Doc. 271.•••.•••-58')).toBeOnTheScreen();
});
