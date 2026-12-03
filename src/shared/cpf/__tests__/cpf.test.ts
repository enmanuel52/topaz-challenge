import { cpfDigits, formatCpf, isValidCpf, maskCpf } from '..';

it('accepts a CPF with valid check digits, formatted or not', () => {
  expect(isValidCpf('052.341.876-08')).toBe(true);
  expect(isValidCpf('05234187608')).toBe(true);
});

it.each([
  ['wrong check digits', '052.341.876-12'],
  ['repeated digits', '111.111.111-11'],
  ['too short', '052.341.876-0'],
  ['too long', '052.341.876-081'],
  ['empty', ''],
])('rejects %s', (_, value) => {
  expect(isValidCpf(value)).toBe(false);
});

it.each([
  ['', ''],
  ['052', '052'],
  ['0523', '052.3'],
  ['052341876', '052.341.876'],
  ['0523418760', '052.341.876-0'],
  ['05234187608999', '052.341.876-08'],
])('formats %p while typing as %p', (value, expected) => {
  expect(formatCpf(value)).toBe(expected);
});

it('strips formatting', () => {
  expect(cpfDigits('052.341.876-08')).toBe('05234187608');
});

it('masks the middle digits', () => {
  expect(maskCpf('05234187608')).toBe('052.•••.•••-08');
});
