import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { useBalance } from '@/features/balance';
import { today as todayOf } from '@/shared/dates';
import { usePreferences } from '@/shared/preferences';

import { useSendTransfer } from '../api/useSendTransfer';
import { toTransferError, type TransferError } from '../model/transferError';
import {
  toSentTransfer,
  transferFormSchema,
  type SentTransfer,
  type TransferFieldError,
  type TransferForm,
} from '../model/transferForm';

type Options = { document: string; onSent: (transfer: SentTransfer) => void };

export function useTransferForm({ document, onSent }: Options) {
  const preferred = usePreferences((state) => state.currency);
  const { data: balance } = useBalance();
  const send = useSendTransfer();
  const [failure, setFailure] = useState<TransferError | null>(null);
  const isSending = useRef(false);
  const isMounted = useIsMounted();

  const { control, formState, handleSubmit, setValue, trigger } = useForm<TransferForm>({
    resolver: zodResolver(transferFormSchema({ balance, today: todayOf() })),
    defaultValues: { currency: preferred, cents: 0, document, when: 'now', date: null },
  });
  const values = useWatch({ control }) as TransferForm;
  const { isSubmitted, isSubmitting, errors } = formState;

  /** Fields depend on each other, so after the first attempt all are checked again. */
  function change<K extends keyof TransferForm>(name: K, value: TransferForm[K]) {
    setFailure(null);
    setValue(name, value as never);
    if (isSubmitted) void trigger();
  }

  const attempt = handleSubmit(async (form) => {
    setFailure(null);
    const transfer = toSentTransfer(form, todayOf());
    try {
      await send(transfer);
      if (isMounted.current) onSent(transfer);
    } catch (error) {
      if (isMounted.current) setFailure(toTransferError(error));
    }
  });

  /** A second tap may come before the button is drawn disabled. */
  async function submit() {
    if (isSending.current) return;
    isSending.current = true;
    try {
      await attempt();
    } finally {
      isSending.current = false;
    }
  }

  function errorOf(name: 'cents' | 'document' | 'date'): TransferFieldError | undefined {
    if (failure?.kind === 'field' && failure.field === name) return failure.message;
    return errors[name]?.message as TransferFieldError | undefined;
  }

  return {
    values,
    change,
    submit: () => void submit(),
    errorOf,
    isSubmitting,
    /** About the whole transfer rather than one field. */
    failure: failure?.kind === 'field' ? null : (failure?.kind ?? null),
  };
}

function useIsMounted() {
  const isMounted = useRef(true);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);
  return isMounted;
}
