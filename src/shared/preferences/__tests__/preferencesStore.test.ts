import { keyValueStorage } from '@/shared/storage/keyValueStorage';

import { DEFAULT_PREFERENCES, usePreferences } from '..';

async function rehydrateFrom(state: unknown) {
  await keyValueStorage.setItem('preferences', JSON.stringify({ state, version: 0 }));
  await usePreferences.persist.rehydrate();
}

beforeEach(() => {
  usePreferences.setState(DEFAULT_PREFERENCES);
});

it('starts on dollars, the system theme, the device language and immediate lock', () => {
  expect(usePreferences.getState()).toMatchObject({
    currency: 'USD',
    theme: 'system',
    language: null,
    autoLockMinutes: 0,
    isBalanceHidden: false,
  });
});

it('persists changes', async () => {
  usePreferences.getState().setCurrency('UYU');
  usePreferences.getState().setTheme('dark');
  usePreferences.getState().setLanguage('pt-BR');
  usePreferences.getState().setAutoLockMinutes(5);
  usePreferences.getState().toggleBalanceHidden();

  const stored = JSON.parse((await keyValueStorage.getItem('preferences')) ?? '{}');
  expect(stored.state).toMatchObject({
    currency: 'UYU',
    theme: 'dark',
    language: 'pt-BR',
    autoLockMinutes: 5,
    isBalanceHidden: true,
  });
});

it('restores valid values and replaces only the invalid ones', async () => {
  await rehydrateFrom({ theme: 'dark', currency: 'EUR', autoLockMinutes: 99, language: 'fr' });

  expect(usePreferences.getState()).toMatchObject({
    theme: 'dark',
    currency: 'USD',
    autoLockMinutes: 0,
    language: null,
  });
});

it('keeps the defaults when the stored value is not an object', async () => {
  await rehydrateFrom('corrupt');
  expect(usePreferences.getState()).toMatchObject(DEFAULT_PREFERENCES);
});
