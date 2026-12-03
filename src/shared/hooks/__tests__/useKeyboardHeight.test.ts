import { act, renderHook } from '@testing-library/react-native';
import { Keyboard } from 'react-native';

import { useKeyboardHeight } from '../useKeyboardHeight';

it('follows the keyboard', async () => {
  const listeners: Record<string, (event: unknown) => void> = {};
  const remove = jest.fn();
  jest.spyOn(Keyboard, 'addListener').mockImplementation((name, listener) => {
    listeners[name] = listener as (event: unknown) => void;
    return { remove } as never;
  });
  const { result, unmount } = await renderHook(() => useKeyboardHeight());
  expect(result.current).toBe(0);
  await act(async () => listeners.keyboardDidShow?.({ endCoordinates: { height: 300 } }));
  expect(result.current).toBe(300);
  await act(async () => listeners.keyboardDidHide?.({}));
  expect(result.current).toBe(0);
  await unmount();
  expect(remove).toHaveBeenCalledTimes(2);
});
