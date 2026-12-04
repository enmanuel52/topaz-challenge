import type { IsoDate } from '@/shared/dates';

import { splitTransfers, type Transfer } from '@/entities/transfer';

export type ListItem =
  | { type: 'header'; key: string; date: IsoDate; scheduled: boolean }
  | { type: 'row'; key: string; transfer: Transfer; isFirst: boolean; isLast: boolean };

/** One header per day followed by its transfers: scheduled days first, then executed ones. */
export function toListItems(transfers: readonly Transfer[], today: IsoDate): ListItem[] {
  const { scheduled, executed } = splitTransfers(transfers, today);
  return [...scheduled, ...executed].flatMap((transfer, index, all): ListItem[] => {
    const isFirst = all[index - 1]?.date !== transfer.date;
    const isLast = all[index + 1]?.date !== transfer.date;
    const row: ListItem = { type: 'row', key: `${transfer.id}`, transfer, isFirst, isLast };
    if (!isFirst) return [row];
    const { date } = transfer;
    return [{ type: 'header', key: date, date, scheduled: date > today }, row];
  });
}
