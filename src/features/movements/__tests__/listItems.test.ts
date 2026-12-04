import { parseIsoDate } from '@/shared/dates';
import { money } from '@/shared/money';

import { toListItems } from '../model/listItems';
import type { Transfer } from '@/entities/transfer';

const today = parseIsoDate('2026-12-03');

function on(date: string, id: number): Transfer {
  return {
    id,
    date: parseIsoDate(date),
    amount: money(100, 'USD'),
    payee: { document: '05234187608', name: 'Joana Silva' },
  };
}

it('puts a header before the transfers of each day', () => {
  const items = toListItems(
    [on('2026-12-02', 1), on('2026-12-15', 2), on('2026-12-02', 3), on('2026-12-03', 4)],
    today,
  );
  expect(
    items.map((item) =>
      item.type === 'header'
        ? `${item.date}${item.scheduled ? ' scheduled' : ''}`
        : [item.transfer.id, item.isFirst, item.isLast],
    ),
  ).toEqual([
    '2026-12-15 scheduled',
    [2, true, true],
    '2026-12-03',
    [4, true, true],
    '2026-12-02',
    [3, true, false],
    [1, false, true],
  ]);
  expect(new Set(items.map(({ key }) => key)).size).toBe(items.length);
});

it('is empty without transfers', () => {
  expect(toListItems([], today)).toEqual([]);
});
