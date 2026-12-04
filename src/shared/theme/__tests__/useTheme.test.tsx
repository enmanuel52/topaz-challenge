import { act, renderHook } from '@testing-library/react-native';
import { Uniwind } from 'uniwind';

import { usePreferences } from '@/shared/preferences';

import { useApplyTheme } from '../useTheme';

it('follows the theme preference', async () => {
  await renderHook(() => useApplyTheme());
  expect(Uniwind.setTheme).toHaveBeenLastCalledWith('system');
  await act(() => usePreferences.setState({ theme: 'dark' }));
  expect(Uniwind.setTheme).toHaveBeenLastCalledWith('dark');
});
