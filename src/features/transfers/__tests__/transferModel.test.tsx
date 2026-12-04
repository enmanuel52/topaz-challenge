import { renderHook, waitFor } from '@testing-library/react-native';

import { useBalance } from '@/features/balance';
import { useTransfers, type Transfer } from '@/features/movements';
import { PAYEES } from '@/mock-server/db/seed';
import { FAULT_VALUES } from '@/mock-server/faults';
import { ApiError } from '@/shared/api';
import { addDays, parseIsoDate as day, today as todayOf } from '@/shared/dates';
import { money } from '@/shared/money';

import { createTestApi } from '../../../../test/createTestApi';
import { freezeDate } from '../../../../test/freezeDate';
import { useSendTransfer } from '../api/useSendTransfer';
import { recentPayees } from '../model/recentPayees';
import { toTransferError } from '../model/transferError';
import { toSentTransfer, transferFormSchema, type TransferForm } from '../model/transferForm';

const today = day('2026-12-03');
const balance = money(10_000, 'USD');
const VALID: TransferForm = {
  currency: 'USD',
  cents: 10_000,
  document: PAYEES.joana.document,
  when: 'now',
  date: null,
};

function errors(changes: Partial<TransferForm>) {
  const result = transferFormSchema({ balance, today }).safeParse({ ...VALID, ...changes });
  return result.error?.issues.map(({ path, message }) => `${path.join('.')}: ${message}`) ?? [];
}

describe('validation', () => {
  it.each<[string, Partial<TransferForm>, string[]]>([
    ['the whole balance', {}, []],
    ['nothing', { cents: 0 }, ['cents: amountRequired']],
    ['a cent too much', { cents: 10_001 }, ['cents: insufficientFunds']],
    ['the balance in another currency', { cents: 55_895, currency: 'BRL' }, []],
    ['more in another currency', { cents: 55_910, currency: 'BRL' }, ['cents: insufficientFunds']],
    ['too little to debit', { cents: 20, currency: 'UYU' }, ['cents: amountTooSmall']],
    ['the least to debit', { cents: 21, currency: 'UYU' }, []],
    ['a short document', { document: '052' }, ['document: documentInvalid']],
    ['wrong check digits', { document: '05234187612' }, ['document: documentInvalid']],
    ['no date', { when: 'later' }, ['date: dateRequired']],
    ['today, later', { when: 'later', date: today }, ['date: dateOutOfRange']],
    ['tomorrow', { when: 'later', date: addDays(today, 1) }, []],
    ['in a year', { when: 'later', date: addDays(today, 365) }, []],
    ['after a year', { when: 'later', date: addDays(today, 366) }, ['date: dateOutOfRange']],
    ['a date that is not used', { when: 'now', date: day('2020-01-01') }, []],
    ['more than the balance, later', { when: 'later', date: addDays(today, 1), cents: 99_999 }, []],
  ])('%s', (_, changes, expected) => {
    expect(errors(changes)).toEqual(expected);
  });

  it('leaves the balance to the server while it is unknown', () => {
    const result = transferFormSchema({ balance: undefined, today }).safeParse({
      ...VALID,
      cents: 99_999,
    });
    expect(result.success).toBe(true);
  });

  it('reports every field at once', () => {
    expect(errors({ cents: 0, document: '', when: 'later' })).toHaveLength(3);
  });
});

it('uses today unless it is scheduled', () => {
  const date = day('2026-12-15');
  expect(toSentTransfer({ ...VALID, date }, today)).toMatchObject({
    date: today,
    isScheduled: false,
  });
  expect(toSentTransfer({ ...VALID, when: 'later', date }, today)).toMatchObject({
    date,
    isScheduled: true,
  });
});

describe('errors', () => {
  it.each([
    ['insufficient_funds', 'cents', 'insufficientFunds'],
    ['amount_too_small', 'cents', 'amountTooSmall'],
    ['unknown_payee', 'document', 'unknownPayee'],
    ['invalid_date', 'date', 'dateOutOfRange'],
  ])('%s belongs to %s', (code, field, message) => {
    const error = new ApiError('http', { status: 400, code });
    expect(toTransferError(error)).toEqual({ kind: 'field', field, message });
  });

  it.each([
    [new ApiError('http', { status: 400, code: 'invalid_data' }), 'rejected'],
    [new ApiError('http', { status: 500 }), 'uncertain'],
    [new ApiError('network'), 'uncertain'],
    [new ApiError('timeout'), 'uncertain'],
    [new ApiError('invalid_response'), 'uncertain'],
    [new Error('other'), 'uncertain'],
  ])('%s is %s', (error, kind) => {
    expect(toTransferError(error)?.kind).toBe(kind);
  });

  it.each([new ApiError('cancelled'), new ApiError('http', { status: 401 })])(
    'has nobody to tell about %s',
    (error) => expect(toTransferError(error)).toBeNull(),
  );
});

it('lists recent payees once, latest first', () => {
  const to = (id: number, payee: Transfer['payee']): Transfer => ({
    id,
    payee,
    date: today,
    amount: balance,
  });
  const { joana, maria, pedro } = PAYEES;
  const transfers = [to(1, pedro), to(4, joana), to(2, maria), to(3, joana)];
  expect(recentPayees(transfers, 4).map(({ name }) => name)).toEqual([
    joana.name,
    maria.name,
    pedro.name,
  ]);
  expect(recentPayees(transfers, 2)).toHaveLength(2);
  expect(recentPayees([], 4)).toEqual([]);
});

describe('sending', () => {
  beforeEach(() => freezeDate());

  async function setUp() {
    const { api, server, wrapper } = createTestApi();
    api.session.start(await server.token());
    const request = jest.spyOn(api.http, 'request');
    const { result } = await renderHook(
      () => ({ send: useSendTransfer(), balance: useBalance(), list: useTransfers() }),
      { wrapper },
    );
    await waitFor(() => {
      expect(result.current.balance.data).toBeDefined();
      expect(result.current.list.data).toBeDefined();
    });
    const posts = () => request.mock.calls.filter(([{ method }]) => method === 'POST').length;
    return { result, posts };
  }

  const sent = (cents: number) => toSentTransfer({ ...VALID, cents }, todayOf());

  it('debits and lists it', async () => {
    const { result } = await setUp();
    const before = result.current.list.data?.length ?? 0;
    await result.current.send(sent(10_050));
    await waitFor(() => {
      expect(result.current.balance.data).toEqual(money(1_248_050 - 10_050, 'USD'));
      expect(result.current.list.data).toHaveLength(before + 1);
    });
  });

  it('never sends twice, and reads the list after an answer is lost', async () => {
    const { result, posts } = await setUp();
    const before = result.current.list.data?.length ?? 0;
    const cents = Math.round(FAULT_VALUES.lostResponse * 100);
    await expect(result.current.send(sent(cents))).rejects.toMatchObject({ kind: 'network' });
    expect(posts()).toBe(1);
    await waitFor(() => expect(result.current.list.data).toHaveLength(before + 1));
  });
});
