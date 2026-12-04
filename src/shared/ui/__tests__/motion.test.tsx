import { render, screen } from '@testing-library/react-native';

import { Loading, Skeleton } from '../Skeleton';

it('is one thing to a screen reader, however many skeletons it has', async () => {
  await render(
    <Loading>
      <Skeleton />
      <Skeleton />
    </Loading>,
  );
  expect(screen.getAllByRole('progressbar')).toHaveLength(1);
});
