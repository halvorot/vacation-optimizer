/**
 * Norwegian public holidays
 *
 * Fixed dates and Easter-based moving holidays
 */

import { addDays } from 'date-fns';
import type { Holiday } from '../types';

/**
 * Calculate Easter Sunday using the Computus algorithm (Meeus/Jones/Butcher)
 * Works for years 1900-2199
 */
function calculateEaster(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return new Date(year, month - 1, day);
}

/**
 * Fixed Norwegian public holidays (same date every year)
 */
const fixedHolidays = [
  { month: 0, day: 1, name: { no: 'Nyttårsdag', en: "New Year's Day" } },
  { month: 4, day: 1, name: { no: 'Arbeidernes dag', en: 'Labour Day' } },
  { month: 4, day: 17, name: { no: 'Grunnlovsdag', en: 'Constitution Day' } },
  { month: 11, day: 25, name: { no: 'Første juledag', en: 'Christmas Day' } },
  { month: 11, day: 26, name: { no: 'Andre juledag', en: 'Boxing Day' } },
];

/**
 * Generate all Norwegian public holidays for a given year
 */
export function getNorwayHolidays(year: number, language: 'no' | 'en' = 'no'): Holiday[] {
  const holidays: Holiday[] = [];
  const easter = calculateEaster(year);

  // Fixed holidays
  fixedHolidays.forEach(({ month, day, name }) => {
    holidays.push({
      id: `${year}-${month}-${day}`,
      date: new Date(year, month, day),
      name: name[language],
      isEnabled: true,
      isCustom: false,
    });
  });

  // Easter-based moving holidays
  const easterHolidays = [
    { offset: -3, name: { no: 'Skjærtorsdag', en: 'Maundy Thursday' } },
    { offset: -2, name: { no: 'Langfredag', en: 'Good Friday' } },
    { offset: 0, name: { no: 'Første påskedag', en: 'Easter Sunday' } },
    { offset: 1, name: { no: 'Andre påskedag', en: 'Easter Monday' } },
    { offset: 39, name: { no: 'Kristi himmelfartsdag', en: 'Ascension Day' } },
    { offset: 49, name: { no: 'Første pinsedag', en: 'Whit Sunday' } },
    { offset: 50, name: { no: 'Andre pinsedag', en: 'Whit Monday' } },
  ];

  easterHolidays.forEach(({ offset, name }) => {
    const date = addDays(easter, offset);
    holidays.push({
      id: `${year}-easter-${offset}`,
      date,
      name: name[language],
      isEnabled: true,
      isCustom: false,
    });
  });

  // Sort by date
  holidays.sort((a, b) => a.date.getTime() - b.date.getTime());

  return holidays;
}

/**
 * Get holiday name in specified language
 */
export function getHolidayName(
  holidayId: string,
  language: 'no' | 'en'
): string | undefined {
  const yearMatch = holidayId.match(/^(\d{4})-/);
  if (!yearMatch) return undefined;

  const year = parseInt(yearMatch[1], 10);
  const holidays = getNorwayHolidays(year, language);
  const holiday = holidays.find((h) => h.id === holidayId);

  return holiday?.name;
}
