/**
 * Scoring functions for optimization algorithm
 *
 * Scoring philosophy:
 * - Favor longer vacation periods (threshold bonuses at 5 and 7 days)
 * - Deprioritize short vacation periods (≤3 days)
 * - Penalize creating short work gaps (1-2 isolated work days)
 */

import type { DayScore, Constraint } from '../../types';
import {
  countConsecutiveBefore,
  countConsecutiveAfter,
  isWithinRange,
  addDays,
  isSameDay,
} from '../calendar/dateUtils';

/** Scoring constants - tuned for human-like vacation preferences */
export const SCORING = {
  // Bonuses
  BRIDGE_BONUS: 5, // Connects two periods
  EXTEND_BONUS: 2, // Extends existing period
  CONSTRAINT_BONUS: 3, // Helps satisfy must-take constraint
  THRESHOLD_5_DAYS: 2, // Resulting period reaches 5+ days
  THRESHOLD_7_DAYS: 4, // Resulting period reaches 7+ days (real vacation)

  // Penalties
  STANDALONE_PENALTY: -2, // No adjacent off days
  SHORT_PERIOD_PENALTY: -2, // Creates isolated ≤3 day period
  WORK_GAP_1_DAY_PENALTY: -5, // Creates 1-day work gap (heavy)
  WORK_GAP_2_DAY_PENALTY: -2, // Creates 2-day work gap (mild)
} as const;

/**
 * Detect short work gaps that would be created by selecting a candidate day
 *
 * A work gap is created when vacation days sandwich a small number of work days.
 * E.g., taking Mon, Tue, Thu, Fri creates a 1-day work gap on Wednesday.
 *
 * @returns Array of work gap lengths (1 or 2) that would be created
 */
export function detectShortWorkGaps(
  candidate: Date,
  selected: Date[],
  alreadySet: Date[],
  weekends: Date[],
  holidays: Date[]
): number[] {
  const allOffDays = [...selected, ...alreadySet, ...weekends, ...holidays, candidate];
  const gaps: number[] = [];

  // Check for work gap BEFORE the resulting period
  // Find the start of the period this candidate joins/creates
  let periodStart = candidate;
  let checkDate = addDays(candidate, -1);
  while (allOffDays.some((d) => isSameDay(d, checkDate))) {
    periodStart = checkDate;
    checkDate = addDays(checkDate, -1);
  }

  // Now check the days before periodStart for short work gaps
  // Look for pattern: [off days] [1-2 work days] [period we're joining]
  let workDaysBefore = 0;
  checkDate = addDays(periodStart, -1);
  while (
    workDaysBefore < 3 &&
    !allOffDays.some((d) => isSameDay(d, checkDate))
  ) {
    workDaysBefore++;
    checkDate = addDays(checkDate, -1);
  }

  // If we found 1-2 work days AND there are off days before them, it's a gap
  if (workDaysBefore > 0 && workDaysBefore <= 2) {
    if (allOffDays.some((d) => isSameDay(d, checkDate))) {
      gaps.push(workDaysBefore);
    }
  }

  // Check for work gap AFTER the resulting period
  let periodEnd = candidate;
  checkDate = addDays(candidate, 1);
  while (allOffDays.some((d) => isSameDay(d, checkDate))) {
    periodEnd = checkDate;
    checkDate = addDays(checkDate, 1);
  }

  // Check days after periodEnd
  let workDaysAfter = 0;
  checkDate = addDays(periodEnd, 1);
  while (
    workDaysAfter < 3 &&
    !allOffDays.some((d) => isSameDay(d, checkDate))
  ) {
    workDaysAfter++;
    checkDate = addDays(checkDate, 1);
  }

  // If we found 1-2 work days AND there are off days after them, it's a gap
  if (workDaysAfter > 0 && workDaysAfter <= 2) {
    if (allOffDays.some((d) => isSameDay(d, checkDate))) {
      gaps.push(workDaysAfter);
    }
  }

  return gaps;
}

/**
 * Score a candidate day based on how many consecutive days are gained
 * and human-oriented preferences for vacation period lengths
 */
export function scoreCandidate(
  candidate: Date,
  selected: Date[],
  alreadySet: Date[],
  weekends: Date[],
  holidays: Date[],
  constraints: Constraint[] = []
): DayScore {
  // All days that are already off (selected + already-set + weekends + holidays)
  const allOffDays = [...selected, ...alreadySet, ...weekends, ...holidays];

  // Count consecutive days before and after this candidate
  const consecutiveBefore = countConsecutiveBefore(candidate, allOffDays);
  const consecutiveAfter = countConsecutiveAfter(candidate, allOffDays);

  // Total consecutive days in resulting period
  const consecutiveDaysGained = 1 + consecutiveBefore + consecutiveAfter;

  // Base score = consecutive days gained
  let score = consecutiveDaysGained;
  const reasons: string[] = [`Gains ${consecutiveDaysGained} consecutive day(s)`];

  // BONUS: Bridge days (connecting two separate off periods)
  const isBridge = consecutiveBefore > 0 && consecutiveAfter > 0;
  if (isBridge) {
    score += SCORING.BRIDGE_BONUS;
    reasons.push(`bridges two periods (+${SCORING.BRIDGE_BONUS})`);
  }

  // BONUS: Extending existing vacation
  const extendsExisting = consecutiveBefore > 0 || consecutiveAfter > 0;
  if (extendsExisting && !isBridge) {
    // Don't double-report if already mentioned as bridge
    reasons.push('extends existing vacation');
  }
  if (extendsExisting) {
    score += SCORING.EXTEND_BONUS;
  }

  // BONUS: Period length thresholds (human preference for longer periods)
  // Check what period length existed BEFORE vs AFTER adding this day
  const periodBefore = Math.max(consecutiveBefore, consecutiveAfter);
  const periodAfter = consecutiveDaysGained;

  // Bonus for crossing 5-day threshold
  if (periodBefore < 5 && periodAfter >= 5) {
    score += SCORING.THRESHOLD_5_DAYS;
    reasons.push(`reaches 5+ days (+${SCORING.THRESHOLD_5_DAYS})`);
  }

  // Bonus for crossing 7-day threshold (real vacation)
  if (periodBefore < 7 && periodAfter >= 7) {
    score += SCORING.THRESHOLD_7_DAYS;
    reasons.push(`reaches 7+ days (+${SCORING.THRESHOLD_7_DAYS})`);
  }

  // BONUS: Helps satisfy constraints
  constraints.forEach((constraint) => {
    if (constraint.type === 'must-take') {
      if (isWithinRange(candidate, constraint.startDate, constraint.endDate)) {
        score += SCORING.CONSTRAINT_BONUS;
      }
    }
  });

  // PENALTY: Standalone days (no adjacent off days)
  if (!extendsExisting) {
    score += SCORING.STANDALONE_PENALTY;
    reasons.push(`standalone day (${SCORING.STANDALONE_PENALTY})`);
  }

  // PENALTY: Creating short work gaps (isolated 1-2 work days between off periods)
  const workGaps = detectShortWorkGaps(
    candidate,
    selected,
    alreadySet,
    weekends,
    holidays
  );

  for (const gap of workGaps) {
    if (gap === 1) {
      score += SCORING.WORK_GAP_1_DAY_PENALTY;
      reasons.push(`creates 1-day work gap (${SCORING.WORK_GAP_1_DAY_PENALTY})`);
    } else if (gap === 2) {
      score += SCORING.WORK_GAP_2_DAY_PENALTY;
      reasons.push(`creates 2-day work gap (${SCORING.WORK_GAP_2_DAY_PENALTY})`);
    }
  }

  const inConstraintRange = constraints.some((constraint) =>
    isWithinRange(candidate, constraint.startDate, constraint.endDate)
  );
  if (inConstraintRange) {
    reasons.push('helps satisfy constraint');
  }

  return {
    date: candidate,
    score,
    consecutiveDaysGained,
    reasoning: reasons.join(', '),
  };
}

/**
 * Score all candidates and return sorted by score (highest first)
 */
export function scoreAllCandidates(
  candidates: Date[],
  selected: Date[],
  alreadySet: Date[],
  weekends: Date[],
  holidays: Date[],
  constraints: Constraint[] = []
): DayScore[] {
  const scores = candidates.map((candidate) =>
    scoreCandidate(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays,
      constraints
    )
  );

  // Sort by score descending, then by consecutive days gained descending
  scores.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return b.consecutiveDaysGained - a.consecutiveDaysGained;
  });

  return scores;
}

/**
 * Score a candidate day by its marginal utilization
 *
 * Uses the full human-oriented scoring system including:
 * - Period length threshold bonuses
 * - Short period penalties
 * - Short work gap penalties
 */
export function scoreCandidateByUtilization(
  candidate: Date,
  selected: Date[],
  alreadySet: Date[],
  weekends: Date[],
  holidays: Date[],
  constraints: Constraint[] = []
): DayScore {
  // Delegate to the full scoring function which includes all human-oriented adjustments
  return scoreCandidate(
    candidate,
    selected,
    alreadySet,
    weekends,
    holidays,
    constraints
  );
}

/**
 * Score all candidates by utilization and return sorted
 */
export function scoreAllCandidatesByUtilization(
  candidates: Date[],
  selected: Date[],
  alreadySet: Date[],
  weekends: Date[],
  holidays: Date[],
  constraints: Constraint[] = []
): DayScore[] {
  const scores = candidates.map((candidate) =>
    scoreCandidateByUtilization(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays,
      constraints
    )
  );

  // Sort by score (utilization) descending
  scores.sort((a, b) => b.score - a.score);

  return scores;
}
