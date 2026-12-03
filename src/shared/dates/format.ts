import type { Language } from '@/shared/i18n/languages';

import { dateParts, type IsoDate } from './isoDate';

/** Fixed names rather than Intl, whose output varies with the ICU version of each platform. */
const SHORT: Record<Language, string[]> = {
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'],
  'pt-BR': [
    'jan.',
    'fev.',
    'mar.',
    'abr.',
    'mai.',
    'jun.',
    'jul.',
    'ago.',
    'set.',
    'out.',
    'nov.',
    'dez.',
  ],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const LONG: Record<Language, string[]> = {
  es: [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ],
  'pt-BR': [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};

/** 15 dic 2026 · 15 dez. 2026 · Dec 15, 2026 */
export function formatDate(date: IsoDate, language: Language): string {
  const { year, monthIndex, day } = dateParts(date);
  const month = SHORT[language][monthIndex];
  return language === 'en' ? `${month} ${day}, ${year}` : `${day} ${month} ${year}`;
}

/** 15 dic · 15 dez. · Dec 15 */
export function formatDayMonth(date: IsoDate, language: Language): string {
  const { monthIndex, day } = dateParts(date);
  const month = SHORT[language][monthIndex];
  return language === 'en' ? `${month} ${day}` : `${day} ${month}`;
}

/** 15 de diciembre de 2026 · 15 de dezembro de 2026 · December 15, 2026 */
export function formatLongDate(date: IsoDate, language: Language): string {
  const { year, monthIndex, day } = dateParts(date);
  const month = LONG[language][monthIndex];
  return language === 'en' ? `${month} ${day}, ${year}` : `${day} de ${month} de ${year}`;
}

/** 1 – 15 dic · Dec 1 – 15 within a month, and both ends in full otherwise. */
export function formatDayRange(from: IsoDate, to: IsoDate, language: Language): string {
  const start = dateParts(from);
  const end = dateParts(to);
  if (start.year !== end.year) {
    return `${formatDate(from, language)} – ${formatDate(to, language)}`;
  }
  if (start.monthIndex !== end.monthIndex) {
    return `${formatDayMonth(from, language)} – ${formatDayMonth(to, language)}`;
  }
  return language === 'en'
    ? `${formatDayMonth(from, language)} – ${end.day}`
    : `${start.day} – ${formatDayMonth(to, language)}`;
}
