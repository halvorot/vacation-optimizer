/**
 * Optimization-related type definitions
 */

import type { VacationPeriod } from './calendar';

/**
 * Result of optimization algorithm
 */
export interface OptimizationResult {
  /** Days recommended by optimizer */
  optimizedDays: Date[];

  /** Vacation periods created (sorted by length, longest first) */
  periods: VacationPeriod[];

  /** The longest vacation period */
  longestPeriod: VacationPeriod | null;

  /** Statistics about the optimization */
  stats: OptimizationStats;
}

/**
 * Statistics about the optimization result
 */
export interface OptimizationStats {
  /** Number of vacation days used */
  vacationDaysUsed: number;

  /** Number of vacation days remaining */
  vacationDaysRemaining: number;

  /** Number of distinct vacation periods */
  numberOfPeriods: number;

  /** Average length of vacation periods */
  averagePeriodLength: number;

  /** Efficiency score: total consecutive days / vacation days used */
  efficiencyScore: number;
}

/**
 * Score for a candidate day
 */
export interface DayScore {
  /** The date being scored */
  date: Date;

  /** Calculated score */
  score: number;

  /** Number of consecutive days gained if this day is selected */
  consecutiveDaysGained: number;

  /** Human-readable reasoning for the score */
  reasoning: string;
}

/**
 * A cluster of consecutive workdays that form one contiguous off-period
 */
export interface VacationCluster {
  /** Workdays to take as vacation (the cost) */
  workdays: Date[];

  /** Total consecutive days off when taking this cluster (the benefit) */
  totalDaysOff: number;

  /** Utilization ratio: totalDaysOff / workdays.length */
  utilization: number;

  /** First day of the resulting period (including weekends/holidays before) */
  startDate: Date;

  /** Last day of the resulting period (including weekends/holidays after) */
  endDate: Date;
}

/**
 * Error thrown when constraint cannot be satisfied
 */
export class ConstraintError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConstraintError';
  }
}

/**
 * Error thrown when optimization fails
 */
export class OptimizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OptimizationError';
  }
}
