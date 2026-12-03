/** A calendar day, YYYY-MM-DD, with no time or time zone. Sorts correctly as text. */
export type IsoDate = string & { readonly __brand: 'IsoDate' };

/** Injected wherever "now" matters, so tests and the mock server control it. */
export type Clock = () => Date;

export const systemClock: Clock = () => new Date();

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

function build(year: number, monthIndex: number, day: number): IsoDate {
  return `${pad(year, 4)}-${pad(monthIndex + 1)}-${pad(day)}` as IsoDate;
}

export function isIsoDate(value: string): value is IsoDate {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year ?? 0, (month ?? 0) - 1, day));
  return date.getUTCMonth() === (month ?? 0) - 1 && date.getUTCDate() === day;
}

export function parseIsoDate(value: string): IsoDate {
  if (!isIsoDate(value)) throw new RangeError(`Not a calendar date: ${value}`);
  return value;
}

function parts(date: IsoDate): { year: number; monthIndex: number; day: number } {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return { year, monthIndex: month - 1, day };
}

/** The calendar day on the device's clock. */
export function toIsoDate(date: Date): IsoDate {
  return build(date.getFullYear(), date.getMonth(), date.getDate());
}

export function today(clock: Clock = systemClock): IsoDate {
  return toIsoDate(clock());
}

/** Local midnight, for iOS pickers. */
export function toLocalDate(date: IsoDate): Date {
  const { year, monthIndex, day } = parts(date);
  return new Date(year, monthIndex, day);
}

/**
 * Material date pickers exchange UTC midnight. Reading their result with local getters gives
 * the previous day west of Greenwich, so these two functions are the only bridge to them.
 */
export function toUtcDate(date: IsoDate): Date {
  const { year, monthIndex, day } = parts(date);
  return new Date(Date.UTC(year, monthIndex, day));
}

export function fromUtcDate(date: Date): IsoDate {
  return build(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function addDays(date: IsoDate, amount: number): IsoDate {
  const utc = toUtcDate(date);
  utc.setUTCDate(utc.getUTCDate() + amount);
  return fromUtcDate(utc);
}

export function startOfMonth(date: IsoDate): IsoDate {
  return `${date.slice(0, 8)}01` as IsoDate;
}

export function endOfMonth(date: IsoDate): IsoDate {
  const { year, monthIndex } = parts(date);
  return fromUtcDate(new Date(Date.UTC(year, monthIndex + 1, 0)));
}

export function dateParts(date: IsoDate) {
  return parts(date);
}
