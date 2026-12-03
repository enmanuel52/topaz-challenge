import { screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

it('boots to the initial route', async () => {
  await renderRouter('./src/app');
  expect(await screen.findByText('BancoXYZ')).toBeOnTheScreen();
});
