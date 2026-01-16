/**
 * Main optimization algorithm
 *
 * Cluster-based greedy algorithm to maximize vacation utilization
 * (total consecutive days off / vacation days used)
 */

import type {
  OptimizationInputs,
  OptimizationResult,
  Constraint,
  VacationCluster,
} from '../../types';
import { OptimizationError } from '../../types';
import { scoreAllCandidatesByUtilization } from './scorer';
import {
  validateConstraintAchievable,
  validateConstraintSatisfied,
  willSatisfyConstraint,
  removeCandidate,
} from './validator';
import {
  buildCandidates,
  getWeekends,
  getEnabledHolidays,
  calculatePeriods,
  calculateStats,
} from './utils';
import {
  identifyClusters,
  generateSubClusters,
  clusterOverlapsSelected,
  sortClustersByUtilization,
} from './clusters';
import { isSameDay, isWithinRange } from '../calendar/dateUtils';

/**
 * Optimize vacation day selection to maximize utilization
 *
 * Uses a cluster-based approach:
 * 1. Identify clusters of consecutive workdays
 * 2. Handle constraints first (select best clusters in constraint ranges)
 * 3. Fill remaining budget with highest-utilization clusters
 * 4. Use individual day selection as fallback
 *
 * @param inputs - User inputs for optimization
 * @returns Optimization result with recommended days and statistics
 * @throws {OptimizationError} If optimization fails
 * @throws {ConstraintError} If constraint cannot be satisfied
 */
export function optimize(inputs: OptimizationInputs): OptimizationResult {
  const {
    year,
    availableVacationDays,
    holidays,
    alreadySetDays,
    constraints = [],
    maxPeriodLength = 23, // Default: 3 weeks + weekend
  } = inputs;

  // Validate inputs
  if (availableVacationDays === 0) {
    throw new OptimizationError('No vacation days available');
  }

  if (availableVacationDays < 0 || availableVacationDays > 50) {
    throw new OptimizationError(
      'Invalid vacation days (must be between 0 and 50)'
    );
  }

  // Build candidates (excludes weekends, holidays, already-set, avoid ranges)
  const candidates = buildCandidates(inputs, constraints);

  if (candidates.length === 0) {
    throw new OptimizationError(
      'No valid candidate days available in optimization period'
    );
  }

  // Get weekends and holidays
  const weekends = getWeekends(year);
  const holidayDates = getEnabledHolidays(holidays);
  const offDays = [...weekends, ...holidayDates, ...alreadySetDays];

  // Validate all constraints are achievable
  constraints.forEach((constraint) => {
    validateConstraintAchievable(candidates, availableVacationDays, constraint);
  });

  // Identify clusters
  const clusters = identifyClusters(
    candidates,
    weekends,
    holidayDates,
    alreadySetDays
  );

  // Select vacation days using cluster-based approach
  const selected = selectVacationDays(
    clusters,
    candidates,
    availableVacationDays,
    constraints,
    offDays,
    alreadySetDays,
    weekends,
    holidayDates,
    maxPeriodLength
  );

  // Validate all constraints were satisfied
  constraints.forEach((constraint) => {
    if (!validateConstraintSatisfied(selected, constraint)) {
      throw new OptimizationError(
        `Failed to satisfy constraint: ${constraint.description}`
      );
    }
  });

  // Calculate periods
  const periods = calculatePeriods(
    selected,
    alreadySetDays,
    weekends,
    holidayDates
  );

  // Calculate stats (include already-set days in utilization denominator)
  const stats = calculateStats(
    periods,
    selected.length,
    alreadySetDays.length,
    availableVacationDays
  );

  // Find longest period
  const longestPeriod = periods.length > 0 ? periods[0] : null;

  return {
    optimizedDays: selected.sort((a, b) => a.getTime() - b.getTime()),
    periods,
    longestPeriod,
    stats,
  };
}

/**
 * Select vacation days using cluster-based greedy algorithm
 */
function selectVacationDays(
  clusters: VacationCluster[],
  candidates: Date[],
  budget: number,
  constraints: Constraint[],
  offDays: Date[],
  alreadySetDays: Date[],
  weekends: Date[],
  holidayDates: Date[],
  maxPeriodLength: number
): Date[] {
  const selected: Date[] = [];
  let remainingCandidates = [...candidates];

  // Phase 1: Satisfy constraints first
  const mustTakeConstraints = constraints.filter((c) => c.type === 'must-take');

  for (const constraint of mustTakeConstraints) {
    const daysNeeded = constraint.minDays || 0;
    const daysInRange = selected.filter((d) =>
      isWithinRange(d, constraint.startDate, constraint.endDate)
    ).length;
    const stillNeeded = daysNeeded - daysInRange;

    if (stillNeeded > 0) {
      // Find clusters within constraint range
      const constraintClusters = clusters.filter((cluster) =>
        cluster.workdays.some((d) =>
          isWithinRange(d, constraint.startDate, constraint.endDate)
        )
      );

      // Select days from best clusters in constraint range
      const constraintSelected = selectFromClusters(
        constraintClusters,
        selected,
        stillNeeded,
        budget,
        offDays,
        constraint,
        [],
        [],
        maxPeriodLength
      );

      selected.push(...constraintSelected);
      remainingCandidates = remainingCandidates.filter(
        (c) => !selected.some((s) => isSameDay(s, c))
      );
    }
  }

  // Phase 2: Fill remaining budget with best clusters
  const remainingBudget = budget - selected.length;

  if (remainingBudget > 0) {
    // Rebuild clusters from remaining candidates
    const remainingClusters = identifyClusters(
      remainingCandidates,
      weekends,
      holidayDates,
      [...alreadySetDays, ...selected]
    );

    const additionalDays = selectFromClusters(
      remainingClusters,
      selected,
      remainingBudget,
      budget,
      [...offDays, ...selected],
      null,
      constraints,
      remainingCandidates,
      maxPeriodLength
    );

    selected.push(...additionalDays);
    remainingCandidates = remainingCandidates.filter(
      (c) => !selected.some((s) => isSameDay(s, c))
    );
  }

  // Phase 3: Fill any remaining budget with individual days (fallback)
  const finalRemaining = budget - selected.length;

  if (finalRemaining > 0 && remainingCandidates.length > 0) {
    const fallbackDays = selectIndividualDays(
      remainingCandidates,
      selected,
      finalRemaining,
      budget,
      constraints,
      alreadySetDays,
      weekends,
      holidayDates
    );

    selected.push(...fallbackDays);
  }

  return selected;
}

/**
 * Select days from clusters by utilization
 */
function selectFromClusters(
  clusters: VacationCluster[],
  alreadySelected: Date[],
  needed: number,
  totalBudget: number,
  offDays: Date[],
  targetConstraint: Constraint | null,
  allConstraints: Constraint[] = [],
  candidates: Date[] = [],
  maxPeriodLength: number = 23
): Date[] {
  const selected: Date[] = [];
  let remaining = needed;

  // Generate all sub-clusters for flexibility
  const allOptions: VacationCluster[] = [];

  for (const cluster of clusters) {
    if (clusterOverlapsSelected(cluster, [...alreadySelected, ...selected])) {
      continue;
    }

    const subClusters = generateSubClusters(cluster, offDays);

    // Filter out clusters that exceed max period length
    const validClusters = subClusters.filter(
      (c) => c.totalDaysOff <= maxPeriodLength
    );
    allOptions.push(...validClusters);
  }

  // Sort by human-oriented score (utilization + period length + work gap penalties)
  const sortedOptions = sortClustersByUtilization(allOptions, offDays);

  // Greedily select clusters
  for (const option of sortedOptions) {
    if (remaining <= 0) break;

    // Skip if overlaps with selected
    if (clusterOverlapsSelected(option, [...alreadySelected, ...selected])) {
      continue;
    }

    // Skip if too large for remaining budget
    if (option.workdays.length > remaining) {
      continue;
    }

    // For constraint-targeted selection, ensure days are in range
    if (targetConstraint) {
      const daysInRange = option.workdays.filter((d) =>
        isWithinRange(d, targetConstraint.startDate, targetConstraint.endDate)
      );
      if (daysInRange.length === 0) continue;
    }

    // Check if selecting this cluster allows all constraints to be satisfied
    if (allConstraints.length > 0 && candidates.length > 0) {
      const tempSelected = [
        ...alreadySelected,
        ...selected,
        ...option.workdays,
      ];
      const tempCandidates = candidates.filter(
        (c) => !tempSelected.some((s) => isSameDay(s, c))
      );

      const allSatisfiable = allConstraints.every((constraint) =>
        willSatisfyConstraint(
          tempSelected,
          tempCandidates,
          totalBudget,
          constraint
        )
      );

      if (!allSatisfiable) continue;
    }

    // Select this cluster
    selected.push(...option.workdays);
    remaining -= option.workdays.length;
  }

  return selected;
}

/**
 * Select individual days as fallback (when clusters don't fit)
 */
function selectIndividualDays(
  candidates: Date[],
  alreadySelected: Date[],
  needed: number,
  totalBudget: number,
  constraints: Constraint[],
  alreadySetDays: Date[],
  weekends: Date[],
  holidayDates: Date[]
): Date[] {
  const selected: Date[] = [];
  let remainingCandidates = candidates.filter(
    (c) => !alreadySelected.some((s) => isSameDay(s, c))
  );
  let remaining = needed;

  while (remaining > 0 && remainingCandidates.length > 0) {
    // Score candidates by utilization
    const scores = scoreAllCandidatesByUtilization(
      remainingCandidates,
      [...alreadySelected, ...selected],
      alreadySetDays,
      weekends,
      holidayDates,
      constraints
    );

    if (scores.length === 0) break;

    const best = scores[0];

    // Check constraint satisfaction
    if (constraints.length > 0) {
      const tempSelected = [...alreadySelected, ...selected, best.date];
      const tempCandidates = removeCandidate(remainingCandidates, best.date);

      const allSatisfiable = constraints.every((constraint) =>
        willSatisfyConstraint(
          tempSelected,
          tempCandidates,
          totalBudget,
          constraint
        )
      );

      if (!allSatisfiable) {
        remainingCandidates = removeCandidate(remainingCandidates, best.date);
        continue;
      }
    }

    selected.push(best.date);
    remainingCandidates = removeCandidate(remainingCandidates, best.date);
    remaining--;
  }

  return selected;
}

/**
 * Export optimizer as default
 */
export default optimize;
