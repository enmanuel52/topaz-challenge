import { isApiError } from '@/shared/api';

import type { TransferFieldError } from './transferForm';

export type TransferError =
  | { kind: 'field'; field: 'cents' | 'document' | 'date'; message: TransferFieldError }
  /** It may have been sent. The user must check before trying again. */
  | { kind: 'uncertain' }
  | { kind: 'rejected' };

const FIELD_ERRORS: Record<string, Extract<TransferError, { kind: 'field' }>> = {
  insufficient_funds: { kind: 'field', field: 'cents', message: 'insufficientFunds' },
  amount_too_small: { kind: 'field', field: 'cents', message: 'amountTooSmall' },
  unknown_payee: { kind: 'field', field: 'document', message: 'unknownPayee' },
  invalid_date: { kind: 'field', field: 'date', message: 'dateOutOfRange' },
};

/** What to tell the user, or null when there is nobody to tell. */
export function toTransferError(error: unknown): TransferError | null {
  if (!isApiError(error)) return { kind: 'uncertain' };
  if (error.kind === 'cancelled' || error.status === 401) return null;
  if (error.kind === 'http' && error.status && error.status < 500) {
    return FIELD_ERRORS[error.code ?? ''] ?? { kind: 'rejected' };
  }
  return { kind: 'uncertain' };
}
