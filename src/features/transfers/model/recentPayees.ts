import type { Transfer } from '@/features/movements';

export type Payee = Transfer['payee'];

/** Each payee once, the latest one transferred to first. */
export function recentPayees(transfers: readonly Transfer[], limit: number): Payee[] {
  const byDocument = new Map<string, Payee>();
  for (const { payee } of [...transfers].sort((a, b) => b.id - a.id)) {
    if (!byDocument.has(payee.document)) byDocument.set(payee.document, payee);
  }
  return [...byDocument.values()].slice(0, limit);
}
