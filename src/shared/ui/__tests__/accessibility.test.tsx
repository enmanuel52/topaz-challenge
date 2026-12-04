import { render, renderHook, screen } from '@testing-library/react-native';

import { AccessibilityInfo, Dimensions, Platform } from 'react-native';

import { useLargeText } from '@/shared/hooks/useLargeText';

import { Loading, Skeleton } from '../Skeleton';
import { StateMessage } from '../StateMessage';

it('is one thing to a screen reader, however many skeletons it has', async () => {
  await render(
    <Loading>
      <Skeleton />
      <Skeleton />
    </Loading>,
  );
  expect(screen.getAllByRole('progressbar')).toHaveLength(1);
});

it.each([
  ['ios', 1],
  ['android', 0],
] as const)('reads an empty state out once on %s, if it has no live regions', async (os, times) => {
  const platform = Platform.OS;
  Platform.OS = os;
  const announce = jest
    .spyOn(AccessibilityInfo, 'announceForAccessibility')
    .mockImplementation(() => undefined);
  const view = await render(<StateMessage icon="list" title="Nada" message="Aún no hay" />);
  await view.rerender(<StateMessage icon="list" title="Nada" message="Aún no hay" />);
  expect(announce).toHaveBeenCalledTimes(times);
  if (times) expect(announce).toHaveBeenCalledWith('Nada. Aún no hay');
  Platform.OS = platform;
  announce.mockRestore();
});

it.each([
  [1, false],
  [1.49, false],
  [1.5, true],
])('text at %d is large: %s', async (fontScale, expected) => {
  jest.spyOn(Dimensions, 'get').mockReturnValue({ width: 390, height: 844, scale: 2, fontScale });
  const { result } = await renderHook(useLargeText);
  expect(result.current).toBe(expected);
  jest.restoreAllMocks();
});
