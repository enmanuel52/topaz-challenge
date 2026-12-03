import {
  addDays,
  endOfMonth,
  formatDate,
  formatDayMonth,
  formatLongDate,
  fromUtcDate,
  isIsoDate,
  parseIsoDate,
  startOfMonth,
  toIsoDate,
  today,
  toLocalDate,
  toUtcDate,
} from '..';

const day = parseIsoDate('2026-12-15');

describe('isIsoDate', () => {
  it.each(['2026-12-15', '2028-02-29'])('accepts %s', (value) => {
    expect(isIsoDate(value)).toBe(true);
  });

  it.each([
    '',
    '15/12/2026',
    '2026-13-01',
    '2026-02-30',
    '2027-02-29',
    '2026-1-1',
    '2026-12-15T00:00',
  ])('rejects %p', (value) => {
    expect(isIsoDate(value)).toBe(false);
    expect(() => parseIsoDate(value)).toThrow(RangeError);
  });
});

describe('picker bridges', () => {
  it('round-trips through local midnight', () => {
    expect(toIsoDate(toLocalDate(day))).toBe(day);
  });

  it('round-trips through UTC midnight', () => {
    expect(toUtcDate(day).toISOString()).toBe('2026-12-15T00:00:00.000Z');
    expect(fromUtcDate(toUtcDate(day))).toBe(day);
  });

  it('keeps the day a Material picker reports, whatever the time zone', () => {
    expect(fromUtcDate(new Date('2026-12-16T00:00:00.000Z'))).toBe('2026-12-16');
  });
});

describe('today', () => {
  it('is the local calendar day, even just before midnight', () => {
    expect(today(() => new Date(2026, 11, 3, 23, 59))).toBe('2026-12-03');
    expect(today(() => new Date(2026, 11, 4, 0, 0))).toBe('2026-12-04');
  });
});

describe('arithmetic', () => {
  it('crosses months, years and leap days', () => {
    expect(addDays(parseIsoDate('2026-12-31'), 1)).toBe('2027-01-01');
    expect(addDays(parseIsoDate('2028-02-28'), 1)).toBe('2028-02-29');
    expect(addDays(parseIsoDate('2026-03-01'), -1)).toBe('2026-02-28');
  });

  it('finds the month bounds', () => {
    expect(startOfMonth(day)).toBe('2026-12-01');
    expect(endOfMonth(day)).toBe('2026-12-31');
    expect(endOfMonth(parseIsoDate('2028-02-10'))).toBe('2028-02-29');
  });
});

describe('formatting', () => {
  it.each([
    ['es', '15 dic 2026', '15 dic', '15 de diciembre de 2026'],
    ['pt-BR', '15 dez. 2026', '15 dez.', '15 de dezembro de 2026'],
    ['en', 'Dec 15, 2026', 'Dec 15', 'December 15, 2026'],
  ] as const)('matches the design in %s', (language, short, dayMonth, long) => {
    expect(formatDate(day, language)).toBe(short);
    expect(formatDayMonth(day, language)).toBe(dayMonth);
    expect(formatLongDate(day, language)).toBe(long);
  });
});
