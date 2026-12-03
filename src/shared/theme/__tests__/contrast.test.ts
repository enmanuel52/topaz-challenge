import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(__dirname, '../../../global.css'), 'utf8');

function token(platform: string, theme: string, name: string): string {
  const block = css.split(`@variant ${platform} {`)[1]?.split('}')[0] ?? '';
  const value = block.match(new RegExp(`--p-${name}-${theme}: (#[0-9a-f]{6});`))?.[1];
  if (!value) throw new Error(`Missing token ${name} (${platform}, ${theme})`);
  return value;
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const PAIRS: [text: string, background: string][] = [
  ['text', 'bg'],
  ['text', 'surface'],
  ['text-2', 'bg'],
  ['text-2', 'surface'],
  ['accent', 'bg'],
  ['accent', 'surface'],
  ['on-accent', 'accent'],
  ['on-soft', 'soft'],
  ['hero-text', 'hero'],
  ['hero-text-2', 'hero'],
  ['on-hero-accent', 'hero-accent'],
  ['scheduled', 'scheduled-soft'],
  ['danger', 'bg'],
  ['danger', 'surface'],
];

describe.each(['ios', 'android'])('%s tokens', (platform) => {
  describe.each(['light', 'dark'])('%s theme', (theme) => {
    it.each(PAIRS)('%s on %s has a contrast of at least 4.5:1', (text, background) => {
      const ratio = contrast(token(platform, theme, text), token(platform, theme, background));
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  });
});
