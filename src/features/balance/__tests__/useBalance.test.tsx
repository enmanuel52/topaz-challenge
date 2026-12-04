import { renderHook, waitFor } from '@testing-library/react-native';

import { createTestApi } from '../../../../test/createTestApi';
import { useBalance } from '../api/useBalance';

it('gets the balance in cents', async () => {
  const { api, server, wrapper } = createTestApi();
  api.session.start(await server.token());
  const { result } = await renderHook(useBalance, { wrapper });
  await waitFor(() => expect(result.current.data).toEqual({ cents: 1_248_050, currency: 'USD' }));
});

it('rejects a currency the app does not know', async () => {
  const { api, wrapper } = createTestApi();
  api.session.start('token');
  jest
    .spyOn(api.http, 'request')
    .mockImplementation(async ({ schema }) => schema.parse({ currency: 'EUR', accountBalance: 1 }));
  const { result } = await renderHook(useBalance, { wrapper });
  await waitFor(() => expect(result.current.isError).toBe(true));
});
