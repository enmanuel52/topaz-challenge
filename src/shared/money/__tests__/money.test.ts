import {
  convert,
  formatMoney,
  fromApiAmount,
  money,
  parseMoneyInput,
  toApiAmount,
  type Currency,
} from '..';

const plain = (text: string) => text.replace(/ /g, ' ');

describe('convert', () => {
  it('returns the same amount for the same currency', () => {
    expect(convert(money(1250, 'BRL'), 'BRL')).toEqual(money(1250, 'BRL'));
  });

  it.each<[number, Currency, Currency, number]>([
    [100, 'USD', 'BRL', 559],
    [100, 'USD', 'UYU', 4084],
    [1_248_050, 'USD', 'BRL', 6_975_923],
    [559, 'BRL', 'USD', 100],
    [10_000, 'BRL', 'UYU', 73_062],
  ])('converts %i %s cents to %s', (cents, from, to, expected) => {
    expect(convert(money(cents, from), to).cents).toBe(expected);
  });

  it('rounds half away from zero, symmetrically', () => {
    const positive = convert(money(12_345, 'UYU'), 'USD').cents;
    expect(convert(money(-12_345, 'UYU'), 'USD').cents).toBe(-positive);
  });

  it('can round a tiny amount down to zero', () => {
    expect(convert(money(1, 'UYU'), 'USD').cents).toBe(0);
  });

  it('stays exact beyond the safe integer range of the intermediate product', () => {
    expect(convert(money(99_999_999_999, 'USD'), 'UYU').cents).toBe(4_083_756_499_959);
  });
});

describe('formatMoney', () => {
  it.each([
    ['es', 'R$ 1.250,00'],
    ['pt-BR', 'R$ 1.250,00'],
    ['en', 'R$1,250.00'],
  ] as const)('formats reais in %s', (language, expected) => {
    expect(plain(formatMoney(money(125_000, 'BRL'), language))).toBe(expected);
  });

  it('uses a symbol per currency', () => {
    expect(plain(formatMoney(money(1_248_050, 'USD'), 'es'))).toBe('US$ 12.480,50');
    expect(plain(formatMoney(money(5, 'UYU'), 'es'))).toBe('$U 0,05');
  });

  it('groups millions', () => {
    expect(plain(formatMoney(money(123_456_789_00, 'USD'), 'en'))).toBe('US$123,456,789.00');
  });

  it('marks outgoing amounts and negative balances with a minus', () => {
    expect(plain(formatMoney(money(7590, 'BRL'), 'es', { sign: 'negative' }))).toBe('− R$ 75,90');
    expect(plain(formatMoney(money(-7590, 'BRL'), 'es'))).toBe('− R$ 75,90');
  });
});

describe('parseMoneyInput', () => {
  it.each([
    ['', 0],
    ['R$ 0,00', 0],
    ['1', 1],
    ['R$ 1.250,00', 125_000],
    ['US$1,250.00', 125_000],
    ['0005', 5],
    ['abc', 0],
  ])('reads %p as %i cents', (text, cents) => {
    expect(parseMoneyInput(text, 'USD').cents).toBe(cents);
  });

  it('caps the length so amounts stay safe integers', () => {
    expect(parseMoneyInput('9'.repeat(30), 'USD').cents).toBe(99_999_999_999);
  });
});

describe('API amounts', () => {
  it.each([1250.5, 0.1, 0.29, 1.15, 19.99, 12480.5])('round-trips %d', (value) => {
    expect(toApiAmount(fromApiAmount(value, 'USD'))).toBe(value);
  });
});
