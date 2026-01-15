/**
 * Scoring functions for optimization algorithm
 */

import type { DayScore, Constraint } from '../../types';
import {
  countConsecutiveBefore,
  countConsecutiveAfter,
  isWithinRange,
} from '../calendar/dateUtils';

/**
 * Score a candidate day based on how many consecutive days are gained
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

  // Total consecutive days gained if we add this candidate
  const consecutiveDaysGained = 1 + consecutiveBefore + consecutiveAfter;

  // Base score = consecutive days gained
  let score = consecutiveDaysGained;

  // BONUS: Bridge days (connecting two separate off periods)
  // This is highly valuable - turns 2 small periods into 1 large period
  if (consecutiveBefore > 0 && consecutiveAfter > 0) {
    score += 5;
  }

  // BONUS: Extending existing vacation
  // Moderately valuable - makes a good period even better
  if (consecutiveBefore > 0 || consecutiveAfter > 0) {
    score += 2;
  }

  // BONUS: Helps satisfy constraints
  // Encourage taking days in must-take constraint ranges
  constraints.forEach((constraint) => {
    if (constraint.type === 'must-take') {
      if (isWithinRange(candidate, constraint.startDate, constraint.endDate)) {
        score += 3;
      }
    }
  });

  // PENALTY: Standalone days (no adjacent off days)
  // Inefficient use of vacation day - only gain 1 day
  if (consecutiveBefore === 0 && consecutiveAfter === 0) {
    score -= 2;
  }

  // Generate human-readable reasoning
  let reasoning = `Gains ${consecutiveDaysGained} consecutive day(s)`;

  if (consecutiveBefore > 0 && consecutiveAfter > 0) {
    reasoning += `, bridges two periods (${consecutiveBefore} + ${consecutiveAfter})`;
  } else if (consecutiveBefore > 0 || consecutiveAfter > 0) {
    reasoning += `, extends existing vacation`;
  } else {
    reasoning += `, standalone day`;
  }

  const inConstraintRange = constraints.some((constraint) =>
    isWithinRange(candidate, constraint.startDate, constraint.endDate)
  );
  if (inConstraintRange) {
    reasoning += `, helps satisfy constraint`;
  }

  return {
    date: candidate,
    score,
    consecutiveDaysGained,
    reasoning,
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
 * This scores based on the utilization ratio (days off / day used)
 * rather than fixed bonuses.
 */
export function scoreCandidateByUtilization(
  candidate: Date,
  selected: Date[],
  alreadySet: Date[],
  weekends: Date[],
  holidays: Date[],
  constraints: Constraint[] = []
): DayScore {
  const allOffDays = [...selected, ...alreadySet, ...weekends, ...holidays];

  const consecutiveBefore = countConsecutiveBefore(candidate, allOffDays);
  const consecutiveAfter = countConsecutiveAfter(candidate, allOffDays);

  // Total consecutive days in the resulting period
  const consecutiveDaysGained = 1 + consecutiveBefore + consecutiveAfter;

  // Utilization for this single day = days gained / 1
  let score = consecutiveDaysGained;

  // Constraint bonus still applies
  constraints.forEach((constraint) => {
    if (constraint.type === 'must-take') {
      if (isWithinRange(candidate, constraint.startDate, constraint.endDate)) {
        score += 3;
      }
    }
  });

  const reasoning = `Gains ${consecutiveDaysGained} consecutive day(s), utilization ${consecutiveDaysGained.toFixed(1)}x`;

  return {
    date: candidate,
    score,
    consecutiveDaysGained,
    reasoning,
  };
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
