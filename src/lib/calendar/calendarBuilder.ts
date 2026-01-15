/**
 * Calendar data structure builder
 */

import type {
  CalendarDay,
  CalendarMonth,
  Holiday,
  OptimizationResult,
  OptimizationPeriod,
} from '../../types';
import {
  eachDayOfMonth,
  getMonthName,
  isWeekend,
  isSameDay,
  isWithinRange,
  startOfYear,
  endOfYear,
  getToday,
} from './dateUtils';
import { getDay } from 'date-fns';

interface BuildCalendarOptions {
  year: number;
  holidays: Holiday[];
  alreadySetDays: Date[];
  optimizationResult: OptimizationResult | null;
  optimizationPeriod: OptimizationPeriod;
  language: 'no' | 'en';
}

/**
 * Build calendar data for all 12 months
 */
export function buildCalendar(options: BuildCalendarOptions): CalendarMonth[] {
  const {
    year,
    holidays,
    alreadySetDays,
    optimizationResult,
    optimizationPeriod,
    language,
  } = options;

  const months: CalendarMonth[] = [];

  // Determine optimization period start date
  let periodStart: Date;
  if (optimizationPeriod.type === 'whole-year') {
    periodStart = startOfYear(year);
  } else if (optimizationPeriod.type === 'from-today') {
    periodStart = getToday();
  } else {
    periodStart = optimizationPeriod.startDate!;
  }
  const periodEnd = endOfYear(year);

  for (let month = 0; month < 12; month++) {
    const days = eachDayOfMonth(year, month);
    const paddingStart = getMonthPaddingStart(year, month);
    const paddingEnd = getMonthPaddingEnd(year, month);

    const calendarDays: CalendarDay[] = [];

    // Add padding days at start (empty cells)
    for (let i = 0; i < paddingStart; i++) {
      calendarDays.push({
        date: new Date(0), // Placeholder date
        dayOfWeek: i,
        isWeekend: i === 5 || i === 6, // Saturday=5, Sunday=6 in Monday-first
        isHoliday: false,
        isAlreadySet: false,
        isOptimized: false,
        isInOptimizationPeriod: false,
      });
    }

    // Add actual month days
    const actualDays: CalendarDay[] = days.map((date) => {
      // Convert from Sunday-first (0=Sun) to Monday-first (0=Mon)
      const dayOfWeek = (getDay(date) + 6) % 7;
      const weekend = isWeekend(date);

      // Check if holiday
      const holiday = holidays.find(
        (h) => h.isEnabled && isSameDay(h.date, date)
      );

      // Check if already set
      const alreadySet = alreadySetDays.some((d) => isSameDay(d, date));

      // Check if optimized
      const optimized =
        optimizationResult?.optimizedDays.some((d) => isSameDay(d, date)) ??
        false;

      // Check if in optimization period
      const inPeriod = isWithinRange(date, periodStart, periodEnd);

      return {
        date,
        dayOfWeek,
        isWeekend: weekend,
        isHoliday: holiday !== undefined,
        holidayName: holiday?.name,
        isAlreadySet: alreadySet,
        isOptimized: optimized,
        isInOptimizationPeriod: inPeriod,
      };
    });

    calendarDays.push(...actualDays);

    // Add padding days at end (empty cells)
    const lastDay = new Date(year, month + 1, 0);
    const lastDayOfWeek = (getDay(lastDay) + 6) % 7;
    for (let i = 0; i < paddingEnd; i++) {
      const dayOfWeek = lastDayOfWeek + 1 + i;
      calendarDays.push({
        date: new Date(0), // Placeholder date
        dayOfWeek,
        isWeekend: dayOfWeek === 5 || dayOfWeek === 6, // Saturday=5, Sunday=6
        isHoliday: false,
        isAlreadySet: false,
        isOptimized: false,
        isInOptimizationPeriod: false,
      });
    }

    months.push({
      year,
      month,
      monthName: getMonthName(month, language === 'no' ? 'nb' : 'en'),
      days: calendarDays,
    });
  }

  return months;
}

/**
 * Get weekday headers for calendar
 */
export function getWeekdayHeaders(language: 'no' | 'en'): string[] {
  const locale = language === 'no' ? 'nb' : 'en';
  const weekdays: string[] = [];

  // Start from Sunday (0)
  for (let i = 0; i < 7; i++) {
    const dayIndex = (i + 6) % 7; // Adjust to start from Sunday
    const testDate = new Date(2024, 0, dayIndex + 1);

    weekdays.push(
      new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(testDate)
    );
  }

  return weekdays;
}

/**
 * Get padding days for month start (to align with week grid)
 */
export function getMonthPaddingStart(year: number, month: number): number {
  const firstDay = new Date(year, month, 1);
  // Convert from Sunday-first (0=Sun) to Monday-first (0=Mon)
  return (getDay(firstDay) + 6) % 7;
}

/**
 * Get padding days for month end (to complete week grid)
 */
export function getMonthPaddingEnd(year: number, month: number): number {
  const lastDay = new Date(year, month + 1, 0);
  // Convert from Sunday-first (0=Sun) to Monday-first (0=Mon)
  const lastDayOfWeek = (getDay(lastDay) + 6) % 7;
  return lastDayOfWeek === 6 ? 0 : 6 - lastDayOfWeek;
}
