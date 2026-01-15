/**
 * Constraint validation functions
 */

import type { Constraint } from '../../types';
import { ConstraintError } from '../../types';
import { isWithinRange, isSameDay } from '../calendar/dateUtils';

/**
 * Check if constraint can possibly be satisfied given current state
 */
export function willSatisfyConstraint(
  currentSelected: Date[],
  remainingCandidates: Date[],
  totalAvailableDays: number,
  constraint: Constraint
): boolean {
  if (!constraint || constraint.type !== 'must-take') {
    return true; // No constraint to satisfy
  }

  // Count days already selected in constraint range
  const selectedInRange = currentSelected.filter((d) =>
    isWithinRange(d, constraint.startDate, constraint.endDate)
  ).length;

  // Count days available in constraint range
  const availableInRange = remainingCandidates.filter((d) =>
    isWithinRange(d, constraint.startDate, constraint.endDate)
  ).length;

  // Days we can still select
  const daysLeft = totalAvailableDays - currentSelected.length;

  // Maximum possible days we can select in constraint range
  const maxPossibleInRange =
    selectedInRange + Math.min(daysLeft, availableInRange);

  // Can we meet the constraint?
  return maxPossibleInRange >= (constraint.minDays ?? 0);
}

/**
 * Validate that constraint has been satisfied
 */
export function validateConstraintSatisfied(
  selected: Date[],
  constraint: Constraint
): boolean {
  if (!constraint || constraint.type !== 'must-take') {
    return true; // No constraint to validate
  }

  const selectedInRange = selected.filter((d) =>
    isWithinRange(d, constraint.startDate, constraint.endDate)
  ).length;

  return selectedInRange >= (constraint.minDays ?? 0);
}

/**
 * Validate that constraint is achievable before optimization starts
 */
export function validateConstraintAchievable(
  candidates: Date[],
  availableDays: number,
  constraint: Constraint
): void {
  if (constraint.type !== 'must-take') {
    return; // Only must-take constraints need validation
  }

  const candidatesInRange = candidates.filter((d) =>
    isWithinRange(d, constraint.startDate, constraint.endDate)
  );

  if (candidatesInRange.length < (constraint.minDays ?? 0)) {
    throw new ConstraintError(
      `Cannot satisfy constraint: Only ${candidatesInRange.length} workdays available ` +
        `in period, but ${constraint.minDays} required.`
    );
  }

  if (availableDays < (constraint.minDays ?? 0)) {
    throw new ConstraintError(
      `Cannot satisfy constraint: ${constraint.minDays} days required, ` +
        `but only ${availableDays} vacation days available.`
    );
  }
}

/**
 * Remove a candidate from list (helper function)
 */
export function removeCandidate(candidates: Date[], toRemove: Date): Date[] {
  return candidates.filter((c) => !isSameDay(c, toRemove));
}
