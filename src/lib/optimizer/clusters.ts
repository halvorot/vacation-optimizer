/**
 * Cluster identification for vacation optimization
 *
 * A cluster is a group of consecutive workdays that, when taken as vacation,
 * form one contiguous off-period with surrounding weekends/holidays.
 *
 * Scoring philosophy:
 * - Favor longer vacation periods (threshold bonuses at 5 and 7 days)
 * - Deprioritize short vacation periods (≤3 days)
 * - Penalize creating short work gaps (1-2 isolated work days)
 */

import type { VacationCluster } from '../../types';
import {
  isSameDay,
  addDays,
  subtractDays,
  countConsecutiveBefore,
  countConsecutiveAfter,
} from '../calendar/dateUtils';
import { SCORING } from './scorer';

/**
 * Identify all vacation clusters from candidate days
 *
 * Groups consecutive workdays and calculates the total days off
 * when each group is taken as vacation (including surrounding weekends/holidays)
 */
export function identifyClusters(
  candidates: Date[],
  weekends: Date[],
  holidays: Date[],
  alreadySet: Date[]
): VacationCluster[] {
  if (candidates.length === 0) {
    return [];
  }

  // All existing off days (used to calculate period boundaries)
  const offDays = [...weekends, ...holidays, ...alreadySet];

  // Sort candidates chronologically
  const sortedCandidates = [...candidates].sort(
    (a, b) => a.getTime() - b.getTime()
  );

  // Group consecutive workdays into "gaps"
  const gaps: Date[][] = [];
  let currentGap: Date[] = [sortedCandidates[0]];

  for (let i = 1; i < sortedCandidates.length; i++) {
    const day = sortedCandidates[i];
    const prevDay = sortedCandidates[i - 1];
    const daysBetween =
      (day.getTime() - prevDay.getTime()) / (1000 * 60 * 60 * 24);

    if (daysBetween === 1) {
      // Consecutive - add to current gap
      currentGap.push(day);
    } else {
      // Non-consecutive - save current gap and start new one
      gaps.push(currentGap);
      currentGap = [day];
    }
  }
  gaps.push(currentGap);

  // Convert gaps to clusters
  const clusters: VacationCluster[] = [];

  for (const gap of gaps) {
    const cluster = createCluster(gap, offDays);
    clusters.push(cluster);
  }

  return clusters;
}

/**
 * Create a cluster from a group of consecutive workdays
 */
function createCluster(workdays: Date[], offDays: Date[]): VacationCluster {
  const firstDay = workdays[0];
  const lastDay = workdays[workdays.length - 1];

  // Count consecutive off days before and after
  const daysBefore = countConsecutiveBefore(firstDay, offDays);
  const daysAfter = countConsecutiveAfter(lastDay, offDays);

  // Total days off = before + workdays + after
  const totalDaysOff = daysBefore + workdays.length + daysAfter;

  // Calculate period boundaries
  const startDate = subtractDays(firstDay, daysBefore);
  const endDate = addDays(lastDay, daysAfter);

  // Utilization = total days off / vacation days used
  const utilization = totalDaysOff / workdays.length;

  return {
    workdays,
    totalDaysOff,
    utilization,
    startDate,
    endDate,
  };
}

/**
 * Generate sub-clusters (partial selections) from a cluster
 *
 * For a cluster of N workdays, generates clusters of size 1, 2, ..., N-1
 * This allows selecting partial clusters when budget is limited
 */
export function generateSubClusters(
  cluster: VacationCluster,
  offDays: Date[]
): VacationCluster[] {
  const subClusters: VacationCluster[] = [];
  const workdays = cluster.workdays;

  if (workdays.length <= 1) {
    return [cluster];
  }

  // Generate all contiguous sub-selections
  for (let start = 0; start < workdays.length; start++) {
    for (let end = start; end < workdays.length; end++) {
      const subWorkdays = workdays.slice(start, end + 1);

      // Skip full cluster (already included elsewhere)
      if (subWorkdays.length === workdays.length) continue;

      const subCluster = createCluster(subWorkdays, offDays);
      subClusters.push(subCluster);
    }
  }

  // Add the full cluster
  subClusters.push(cluster);

  return subClusters;
}

/**
 * Check if a cluster overlaps with already selected days
 */
export function clusterOverlapsSelected(
  cluster: VacationCluster,
  selected: Date[]
): boolean {
  return cluster.workdays.some((workday) =>
    selected.some((s) => isSameDay(s, workday))
  );
}

/**
 * Check if cluster fits within budget
 */
export function clusterFitsBudget(
  cluster: VacationCluster,
  currentSelected: number,
  totalBudget: number
): boolean {
  return currentSelected + cluster.workdays.length <= totalBudget;
}

/**
 * Calculate human-oriented score for a cluster
 *
 * Factors in:
 * - Base utilization (days off / vacation days)
 * - Period length threshold bonuses (5+, 7+)
 * - Short period penalty (≤3 days)
 * - Work gap detection (1-2 day isolated work periods)
 */
export function calculateClusterScore(
  cluster: VacationCluster,
  offDays: Date[]
): number {
  // Base score from utilization (normalized to ~10 point scale)
  let score = cluster.utilization * 3;

  // BONUS: Period length thresholds
  if (cluster.totalDaysOff >= 5) {
    score += SCORING.THRESHOLD_5_DAYS;
  }
  if (cluster.totalDaysOff >= 7) {
    score += SCORING.THRESHOLD_7_DAYS;
  }

  // PENALTY: Short vacation period (≤3 days) - deprioritize long weekends
  if (cluster.totalDaysOff <= 3) {
    score += SCORING.SHORT_PERIOD_PENALTY;
  }

  // PENALTY: Check for work gaps this cluster would create
  // A work gap exists when there are 1-2 work days between this cluster
  // and an adjacent off period

  const firstWorkday = cluster.workdays[0];
  const lastWorkday = cluster.workdays[cluster.workdays.length - 1];

  // Check BEFORE the cluster
  const gapBefore = detectWorkGapBefore(firstWorkday, offDays);
  if (gapBefore === 1) {
    score += SCORING.WORK_GAP_1_DAY_PENALTY;
  } else if (gapBefore === 2) {
    score += SCORING.WORK_GAP_2_DAY_PENALTY;
  }

  // Check AFTER the cluster
  const gapAfter = detectWorkGapAfter(lastWorkday, offDays);
  if (gapAfter === 1) {
    score += SCORING.WORK_GAP_1_DAY_PENALTY;
  } else if (gapAfter === 2) {
    score += SCORING.WORK_GAP_2_DAY_PENALTY;
  }

  return score;
}

/**
 * Detect work gap before a cluster's first workday
 *
 * Pattern: [off days] [1-2 work days] [cluster start]
 * Returns the gap size (1-2) or 0 if no gap
 */
function detectWorkGapBefore(firstWorkday: Date, offDays: Date[]): number {
  // Count work days before cluster until we hit an off day
  let workDays = 0;
  let checkDate = subtractDays(firstWorkday, 1);

  while (workDays < 3 && !offDays.some((d) => isSameDay(d, checkDate))) {
    workDays++;
    checkDate = subtractDays(checkDate, 1);
  }

  // If we found 1-2 work days AND there are off days before them, it's a gap
  if (workDays > 0 && workDays <= 2) {
    if (offDays.some((d) => isSameDay(d, checkDate))) {
      return workDays;
    }
  }

  return 0;
}

/**
 * Detect work gap after a cluster's last workday
 *
 * Pattern: [cluster end] [1-2 work days] [off days]
 * Returns the gap size (1-2) or 0 if no gap
 */
function detectWorkGapAfter(lastWorkday: Date, offDays: Date[]): number {
  // Count work days after cluster until we hit an off day
  let workDays = 0;
  let checkDate = addDays(lastWorkday, 1);

  while (workDays < 3 && !offDays.some((d) => isSameDay(d, checkDate))) {
    workDays++;
    checkDate = addDays(checkDate, 1);
  }

  // If we found 1-2 work days AND there are off days after them, it's a gap
  if (workDays > 0 && workDays <= 2) {
    if (offDays.some((d) => isSameDay(d, checkDate))) {
      return workDays;
    }
  }

  return 0;
}

/**
 * Sort clusters by human-oriented score (highest first)
 *
 * Considers utilization, period length thresholds, and work gap penalties
 */
export function sortClustersByUtilization(
  clusters: VacationCluster[],
  offDays: Date[] = []
): VacationCluster[] {
  return [...clusters].sort((a, b) => {
    const scoreA = calculateClusterScore(a, offDays);
    const scoreB = calculateClusterScore(b, offDays);

    // Primary: higher score first
    if (scoreB !== scoreA) {
      return scoreB - scoreA;
    }
    // Secondary: more days off first (for same score)
    return b.totalDaysOff - a.totalDaysOff;
  });
}

/**
 * Find best fitting cluster for remaining budget
 *
 * Returns the highest-utilization cluster that fits the budget,
 * considering sub-clusters for flexibility
 */
export function findBestFittingCluster(
  clusters: VacationCluster[],
  selected: Date[],
  budget: number,
  offDays: Date[]
): VacationCluster | null {
  const remaining = budget - selected.length;

  if (remaining <= 0) {
    return null;
  }

  // Generate all sub-clusters for flexibility
  const allOptions: VacationCluster[] = [];

  for (const cluster of clusters) {
    // Skip if overlaps with selected
    if (clusterOverlapsSelected(cluster, selected)) continue;

    // Add cluster and its sub-clusters
    const subClusters = generateSubClusters(cluster, offDays);
    for (const sub of subClusters) {
      if (sub.workdays.length <= remaining) {
        allOptions.push(sub);
      }
    }
  }

  if (allOptions.length === 0) {
    return null;
  }

  // Sort by utilization and return best
  const sorted = sortClustersByUtilization(allOptions);
  return sorted[0];
}
