import { renderHook, waitFor } from '@testing-library/react-native';

import { parseIsoDate } from '@/shared/dates';
import { money } from '@/shared/money';

import { createTestApi } from '../../../../test/createTestApi';
import { useTransfers } from '../api/useTransfers';
import { splitTransfers, transferSchema, type Transfer } from '../model/transfer';

const API_ITEM = {
  id: 7,
  value: 1250.5,
  date: '2026-12-15',
  currency: 'BRL',
  payeer: { document: '05234187608', name: 'Joana Silva' },
};

const today = parseIsoDate('2026-12-03');

function on(date: string, id: number): Transfer {
  return {
    id,
    date: parseIsoDate(date),
    amount: money(100, 'USD'),
    payee: { document: '05234187608', name: 'Joana Silva' },
  };
}

const ids = (transfers: Transfer[]) => transfers.map(({ id }) => id);

it('reads a transfer from the API', () => {
  expect(transferSchema.parse(API_ITEM)).toEqual({
    id: 7,
    amount: { cents: 125_050, currency: 'BRL' },
    date: '2026-12-15',
    payee: { document: '05234187608', name: 'Joana Silva' },
  });
});

it.each([
  { date: '15/12/2026' },
  { currency: 'EUR' },
  { value: '5' },
  { payeer: undefined },
  { id: undefined },
])('rejects %j', (changes) => {
  expect(transferSchema.safeParse({ ...API_ITEM, ...changes }).success).toBe(false);
});

describe('splitTransfers', () => {
  it('counts today as executed', () => {
    const { scheduled, executed } = splitTransfers(
      [on('2026-12-03', 1), on('2026-12-04', 2)],
      today,
    );
    expect([ids(scheduled), ids(executed)]).toEqual([[2], [1]]);
  });

  it('puts the nearest scheduled first', () => {
    const { scheduled } = splitTransfers(
      [on('2026-12-20', 1), on('2026-12-10', 3), on('2026-12-10', 2)],
      today,
    );
    expect(ids(scheduled)).toEqual([2, 3, 1]);
  });

  it('puts the newest executed first', () => {
    const { executed } = splitTransfers(
      [on('2026-11-20', 1), on('2026-12-01', 2), on('2026-12-01', 3)],
      today,
    );
    expect(ids(executed)).toEqual([3, 2, 1]);
  });

  it('leaves the original list as it was', () => {
    const list = [on('2026-11-20', 1), on('2026-12-01', 2)];
    splitTransfers(list, today);
    expect(ids(list)).toEqual([1, 2]);
  });
});

it('gets the list from the API', async () => {
  const { api, server, wrapper } = createTestApi();
  api.session.start(await server.token());
  const { result } = await renderHook(useTransfers, { wrapper });
  await waitFor(() => expect(result.current.data).toHaveLength(60));
});
