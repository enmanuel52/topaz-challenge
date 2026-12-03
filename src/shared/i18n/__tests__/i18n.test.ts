import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences';

import { i18n, LANGUAGES, resolveLanguage } from '..';
import { resources } from '../resources';

function leaves(value: unknown, path = ''): Record<string, string> {
  if (typeof value === 'string') return { [path]: value };
  return Object.entries(value as object).reduce(
    (all, [key, child]) => ({ ...all, ...leaves(child, path ? `${path}.${key}` : key) }),
    {},
  );
}

const placeholders = (text: string) => (text.match(/{{\s*\w+\s*}}/g) ?? []).sort();

describe.each(LANGUAGES)('%s translations', (language) => {
  const reference = leaves(resources.es);
  const translated = leaves(resources[language]);

  it('have the same keys as Spanish', () => {
    expect(Object.keys(translated).sort()).toEqual(Object.keys(reference).sort());
  });

  it('have no empty text and keep the placeholders', () => {
    for (const [key, text] of Object.entries(translated)) {
      expect(text.trim()).not.toBe('');
      expect(placeholders(text)).toEqual(placeholders(reference[key] ?? ''));
    }
  });
});

describe('resolveLanguage', () => {
  it.each([
    ['es', 'es'],
    ['pt', 'pt-BR'],
    ['en', 'en'],
    ['fr', 'es'],
    [null, 'es'],
    [undefined, 'es'],
  ])('resolves the device language %p to %s', (code, expected) => {
    expect(resolveLanguage(code)).toBe(expected);
  });
});

it('follows the language preference', async () => {
  usePreferences.getState().setLanguage('pt-BR');
  expect(i18n.t('today')).toBe('Hoje');
  usePreferences.getState().setLanguage('en');
  expect(i18n.t('today')).toBe('Today');
  usePreferences.setState(DEFAULT_PREFERENCES);
});
