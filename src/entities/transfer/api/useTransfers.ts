import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { useApi } from '@/shared/api';

import { transferSchema } from '../model/transfer';

export const transfersKey = ['transfers'] as const;

const schema = z.array(transferSchema);

export function useTransfers() {
  const { http } = useApi();
  return useQuery({
    queryKey: transfersKey,
    queryFn: ({ signal }) => http.request({ method: 'GET', path: '/transferlist', schema, signal }),
  });
}
