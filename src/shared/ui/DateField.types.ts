import type { IsoDate } from '@/shared/dates';

export type DateFieldProps = {
  label: string;
  value: IsoDate | null;
  onChange: (value: IsoDate) => void;
  /** Shown while there is no value. */
  placeholder: string;
  /** First and last selectable days, both included. */
  min?: IsoDate;
  max?: IsoDate;
};

/** ISO days sort as text. */
export function clampDate(date: IsoDate, min?: IsoDate, max?: IsoDate): IsoDate {
  if (min && date < min) return min;
  if (max && date > max) return max;
  return date;
}
