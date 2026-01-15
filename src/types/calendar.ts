/**
 * Calendar-related type definitions
 */

/**
 * Represents a single day in the calendar
 */
export interface CalendarDay {
  /** The date this day represents */
  date: Date;

  /** Day of week (0 = Sunday, 6 = Saturday) */
  dayOfWeek: number;

  /** Whether this day is a weekend (Saturday or Sunday) */
  isWeekend: boolean;

  /** Whether this day is a public holiday */
  isHoliday: boolean;

  /** Name of the holiday (if isHoliday is true) */
  holidayName?: string;

  /** Whether user manually marked this day as already-set vacation */
  isAlreadySet: boolean;

  /** Whether optimizer recommends taking vacation this day */
  isOptimized: boolean;

  /** Whether this day falls within the optimization period */
  isInOptimizationPeriod: boolean;

  /** Number of consecutive days in the period this day belongs to (for stats) */
  consecutiveDayCount?: number;
}

/**
 * Represents a month's worth of calendar data
 */
export interface CalendarMonth {
  /** Year (e.g., 2026) */
  year: number;

  /** Month (0-11, where 0 = January) */
  month: number;

  /** Name of month (localized) */
  monthName: string;

  /** All days in this month */
  days: CalendarDay[];
}

/**
 * Represents a continuous period of vacation days
 */
export interface VacationPeriod {
  /** Start date of the period */
  start: Date;

  /** End date of the period (inclusive) */
  end: Date;

  /** Total calendar days in this period (including weekends/holidays) */
  totalDays: number;

  /** Number of vacation days used (workdays taken) */
  vacationDaysUsed: number;

  /** Total consecutive days off */
  consecutiveDays: number;
}
