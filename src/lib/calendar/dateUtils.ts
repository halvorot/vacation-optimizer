/**
 * Date utility functions
 *
 * All dates stored as midnight UTC to avoid timezone issues
 */

import {
  getDay,
  isSameDay as dateFnsIsSameDay,
  addDays as dateFnsAddDays,
  subDays,
  startOfYear as dateFnsStartOfYear,
  endOfYear as dateFnsEndOfYear,
  eachDayOfInterval,
  differenceInDays as dateFnsDifferenceInDays,
  format,
  isWithinInterval,
  getMonth,
  getYear,
} from 'date-fns';

/**
 * Normalize date to midnight UTC
 */
export function normalizeDate(date: Date): Date {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
}

/**
 * Check if date is a weekend (Saturday or Sunday)
 */
export function isWeekend(date: Date): boolean {
  const day = getDay(date);
  return day === 0 || day === 6; // Sunday = 0, Saturday = 6
}

/**
 * Check if two dates are the same day (ignoring time)
 */
export function isSameDay(date1: Date, date2: Date): boolean {
  return dateFnsIsSameDay(normalizeDate(date1), normalizeDate(date2));
}

/**
 * Add days to a date
 */
export function addDays(date: Date, amount: number): Date {
  return normalizeDate(dateFnsAddDays(date, amount));
}

/**
 * Subtract days from a date
 */
export function subtractDays(date: Date, amount: number): Date {
  return normalizeDate(subDays(date, amount));
}

/**
 * Get the first day of the year
 */
export function startOfYear(year: number): Date {
  return normalizeDate(dateFnsStartOfYear(new Date(year, 0, 1)));
}

/**
 * Get the last day of the year
 */
export function endOfYear(year: number): Date {
  return normalizeDate(dateFnsEndOfYear(new Date(year, 0, 1)));
}

/**
 * Get all days in a year
 */
export function eachDayOfYear(year: number): Date[] {
  const start = startOfYear(year);
  const end = endOfYear(year);
  return eachDayOfInterval({ start, end }).map(normalizeDate);
}

/**
 * Get all days in a month
 */
export function eachDayOfMonth(year: number, month: number): Date[] {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0); // Last day of month
  return eachDayOfInterval({ start, end }).map(normalizeDate);
}

/**
 * Calculate difference in days between two dates
 */
export function differenceInDays(date1: Date, date2: Date): number {
  return dateFnsDifferenceInDays(normalizeDate(date1), normalizeDate(date2));
}

/**
 * Format date for display
 */
export function formatDate(date: Date, formatString: string = 'PP'): string {
  return format(date, formatString);
}

/**
 * Format date range
 */
export function formatDateRange(start: Date, end: Date): string {
  return `${format(start, 'PP')} - ${format(end, 'PP')}`;
}

/**
 * Check if date is within a date range (inclusive)
 */
export function isWithinRange(
  date: Date,
  start: Date,
  end: Date
): boolean {
  return isWithinInterval(normalizeDate(date), {
    start: normalizeDate(start),
    end: normalizeDate(end),
  });
}

/**
 * Get month name
 */
export function getMonthName(month: number, locale: string = 'en'): string {
  const date = new Date(2000, month, 1);
  return new Intl.DateTimeFormat(locale, { month: 'long' }).format(date);
}

/**
 * Get day of week name
 */
export function getDayName(date: Date, locale: string = 'en'): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(date);
}

/**
 * Get short day of week name (e.g., "Mon", "Tue")
 */
export function getShortDayName(date: Date, locale: string = 'en'): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date);
}

/**
 * Check if date is in the past
 */
export function isPast(date: Date): boolean {
  const today = normalizeDate(new Date());
  return normalizeDate(date) < today;
}

/**
 * Check if date is today
 */
export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

/**
 * Check if date is in the future
 */
export function isFuture(date: Date): boolean {
  const today = normalizeDate(new Date());
  return normalizeDate(date) > today;
}

/**
 * Get today's date (normalized)
 */
export function getToday(): Date {
  return normalizeDate(new Date());
}

/**
 * Count consecutive days before a given date
 */
export function countConsecutiveBefore(
  date: Date,
  offDays: Date[]
): number {
  let count = 0;
  let current = subtractDays(date, 1);

  while (offDays.some((d) => isSameDay(d, current))) {
    count++;
    current = subtractDays(current, 1);
  }

  return count;
}

/**
 * Count consecutive days after a given date
 */
export function countConsecutiveAfter(
  date: Date,
  offDays: Date[]
): number {
  let count = 0;
  let current = addDays(date, 1);

  while (offDays.some((d) => isSameDay(d, current))) {
    count++;
    current = addDays(current, 1);
  }

  return count;
}

/**
 * Get year from date
 */
export function getYearFromDate(date: Date): number {
  return getYear(date);
}

/**
 * Get month from date (0-11)
 */
export function getMonthFromDate(date: Date): number {
  return getMonth(date);
}

/**
 * Create a date from year, month, day
 */
export function createDate(year: number, month: number, day: number): Date {
  return normalizeDate(new Date(year, month, day));
}

/**
 * Check if year is a leap year
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Get number of days in a month
 */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/**
 * Get number of days in a year
 */
export function getDaysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}
