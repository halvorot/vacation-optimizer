/**
 * Optimization utility functions
 */

import type {
  VacationPeriod,
  OptimizationStats,
  Holiday,
  OptimizationInputs,
  Constraint,
} from '../../types';
import {
  eachDayOfYear,
  isWeekend,
  isSameDay,
  differenceInDays,
  startOfYear,
  endOfYear,
  getToday,
  isWithinRange,
} from '../calendar/dateUtils';

/**
 * Build candidate days for optimization
 */
export function buildCandidates(
  inputs: OptimizationInputs,
  constraints: Constraint[] = []
): Date[] {
  const { year, optimizationPeriod, holidays, alreadySetDays } = inputs;

  // Get all days in year
  const allDays = eachDayOfYear(year);

  // Determine period start
  let startDate: Date;
  if (optimizationPeriod.type === 'whole-year') {
    startDate = startOfYear(year);
  } else if (optimizationPeriod.type === 'from-today') {
    startDate = getToday();
  } else {
    startDate = optimizationPeriod.startDate!;
  }

  const endDate = endOfYear(year);

  // Get avoid constraint ranges
  const avoidConstraints = constraints.filter((c) => c.type === 'avoid');

  // Filter to get valid candidates
  return allDays.filter((day) => {
    // Must be within optimization period
    if (day < startDate || day > endDate) return false;

    // Must not be weekend
    if (isWeekend(day)) return false;

    // Must not be enabled holiday
    if (holidays.some((h) => h.isEnabled && isSameDay(h.date, day)))
      return false;

    // Must not be already set
    if (alreadySetDays.some((a) => isSameDay(a, day))) return false;

    // Must not be in avoid constraint range
    if (
      avoidConstraints.some((c) => isWithinRange(day, c.startDate, c.endDate))
    )
      return false;

    return true;
  });
}

/**
 * Get all weekend days in a year
 */
export function getWeekends(year: number): Date[] {
  const allDays = eachDayOfYear(year);
  return allDays.filter(isWeekend);
}

/**
 * Get all enabled holiday dates
 */
export function getEnabledHolidays(holidays: Holiday[]): Date[] {
  return holidays.filter((h) => h.isEnabled).map((h) => h.date);
}

/**
 * Calculate vacation periods from selected days
 *
 * Only returns periods that include at least one vacation day (selected or alreadySet).
 * Pure weekends/holidays without vacation days are not counted.
 */
export function calculatePeriods(
  selected: Date[],
  alreadySet: Date[],
  weekends: Date[],
  holidays: Date[]
): VacationPeriod[] {
  // Combine all off days
  const allOffDays = [...selected, ...alreadySet, ...weekends, ...holidays];

  // Sort by date
  allOffDays.sort((a, b) => a.getTime() - b.getTime());

  const periods: VacationPeriod[] = [];
  let currentPeriod: Date[] = [];

  for (const day of allOffDays) {
    if (currentPeriod.length === 0) {
      currentPeriod.push(day);
    } else {
      const lastDay = currentPeriod[currentPeriod.length - 1];
      const daysBetween = differenceInDays(day, lastDay);

      if (daysBetween === 1) {
        // Consecutive - add to current period
        currentPeriod.push(day);
      } else {
        // Gap - save current period if it has vacation days, then start new one
        if (currentPeriod.length >= 1) {
          const period = createPeriod(currentPeriod, selected, alreadySet);
          // Only include periods with at least one vacation day
          if (period.vacationDaysUsed > 0) {
            periods.push(period);
          }
        }
        currentPeriod = [day];
      }
    }
  }

  // Save final period if it has vacation days
  if (currentPeriod.length >= 1) {
    const period = createPeriod(currentPeriod, selected, alreadySet);
    if (period.vacationDaysUsed > 0) {
      periods.push(period);
    }
  }

  // Sort by consecutive days (longest first)
  periods.sort((a, b) => b.consecutiveDays - a.consecutiveDays);

  return periods;
}

/**
 * Create a vacation period from a list of consecutive days
 */
function createPeriod(
  days: Date[],
  selectedDays: Date[],
  alreadySetDays: Date[]
): VacationPeriod {
  const start = days[0];
  const end = days[days.length - 1];
  const totalDays = days.length;

  // Count how many vacation days were used in this period (both selected and already set)
  const allVacationDays = [...selectedDays, ...alreadySetDays];
  const vacationDaysUsed = days.filter((day) =>
    allVacationDays.some((v) => isSameDay(v, day))
  ).length;

  return {
    start,
    end,
    totalDays,
    vacationDaysUsed,
    consecutiveDays: totalDays,
  };
}

/**
 * Calculate statistics from optimization result
 *
 * @param periods - Calculated vacation periods
 * @param optimizedDaysCount - Number of days selected by optimizer
 * @param alreadySetDaysCount - Number of already-set vacation days
 * @param availableDays - Total available vacation days
 */
export function calculateStats(
  periods: VacationPeriod[],
  optimizedDaysCount: number,
  alreadySetDaysCount: number,
  availableDays: number
): OptimizationStats {
  // Total vacation days used = optimized + already set
  const vacationDaysUsed = optimizedDaysCount + alreadySetDaysCount;
  const vacationDaysRemaining = availableDays - optimizedDaysCount;
  const numberOfPeriods = periods.length;

  const averagePeriodLength =
    numberOfPeriods > 0
      ? periods.reduce((sum, p) => sum + p.consecutiveDays, 0) /
        numberOfPeriods
      : 0;

  // Efficiency: total consecutive days / total vacation days used (including already-set)
  const totalConsecutiveDays = periods.reduce(
    (sum, p) => sum + p.consecutiveDays,
    0
  );
  const efficiencyScore =
    vacationDaysUsed > 0 ? totalConsecutiveDays / vacationDaysUsed : 0;

  return {
    vacationDaysUsed,
    vacationDaysRemaining,
    numberOfPeriods,
    averagePeriodLength: Math.round(averagePeriodLength * 10) / 10, // Round to 1 decimal
    efficiencyScore: Math.round(efficiencyScore * 100) / 100, // Round to 2 decimals
  };
}
