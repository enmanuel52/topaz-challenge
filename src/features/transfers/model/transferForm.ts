import { z } from 'zod';

import { isValidCpf } from '@/shared/cpf';
import { addDays, type IsoDate } from '@/shared/dates';
import { ACCOUNT_CURRENCY, convert, CURRENCIES, money, type Money } from '@/shared/money';

export const MAX_DAYS_AHEAD = 365;

export const firstScheduledDate = (today: IsoDate) => addDays(today, 1);
export const lastScheduledDate = (today: IsoDate) => addDays(today, MAX_DAYS_AHEAD);

/** Messages are translation keys. */
export type TransferFieldError =
  | 'amountRequired'
  | 'amountTooSmall'
  | 'insufficientFunds'
  | 'documentInvalid'
  | 'unknownPayee'
  | 'dateRequired'
  | 'dateOutOfRange';

type Context = {
  /** Unknown while it loads: then only the server checks it. */
  balance: Money | undefined;
  today: IsoDate;
};

export function transferFormSchema({ balance, today }: Context) {
  return z
    .object({
      currency: z.enum(CURRENCIES),
      cents: z.number().int(),
      /** Digits only. */
      document: z.string(),
      when: z.enum(['now', 'later']),
      date: z.custom<IsoDate>((value) => typeof value === 'string').nullable(),
    })
    .superRefine(({ currency, cents, document, when, date }, context) => {
      const add = (path: string, message: TransferFieldError) =>
        context.addIssue({ code: 'custom', path: [path], message });

      const debit = convert(money(cents, currency), ACCOUNT_CURRENCY);
      if (cents <= 0) add('cents', 'amountRequired');
      else if (debit.cents === 0) add('cents', 'amountTooSmall');
      // What is scheduled is paid from the balance of that day.
      else if (when === 'now' && balance && debit.cents > balance.cents) {
        add('cents', 'insufficientFunds');
      }

      if (!isValidCpf(document)) add('document', 'documentInvalid');

      if (when === 'later') {
        if (!date) add('date', 'dateRequired');
        else if (date < firstScheduledDate(today) || date > lastScheduledDate(today)) {
          add('date', 'dateOutOfRange');
        }
      }
    });
}

export type TransferForm = z.infer<ReturnType<typeof transferFormSchema>>;

/** What was sent, for the confirmation. */
export type SentTransfer = {
  amount: Money;
  document: string;
  date: IsoDate;
  isScheduled: boolean;
};

export function toSentTransfer(form: TransferForm, today: IsoDate): SentTransfer {
  const isScheduled = form.when === 'later' && form.date !== null;
  return {
    amount: money(form.cents, form.currency),
    document: form.document,
    date: isScheduled && form.date ? form.date : today,
    isScheduled,
  };
}
