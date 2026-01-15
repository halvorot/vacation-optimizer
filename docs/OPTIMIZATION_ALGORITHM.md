# Optimization Algorithm

## Problem Statement

**Given**:
- Available vacation days (d)
- Set of weekends (W)
- Set of public holidays (H)
- Set of already-set vacation days (A)
- Optimization period (P)
- Optional constraint (C): must take minimum m days within date range [c_start, c_end]

**Goal**: Select d workdays from period P to maximize total consecutive days off

**Constraint**: Selected days must satisfy C if provided

## Algorithm: Greedy with Constraint Satisfaction

### High-Level Overview

```
function optimize(inputs):
  candidates = buildCandidates(inputs)
  selected = []

  while selected.length < availableDays:
    scores = scoreAllCandidates(candidates, selected, weekends, holidays)
    bestDay = selectHighestScoringDay(scores)

    if not satisfiesConstraint(selected + bestDay, constraint):
      backtrack or adjust

    selected.push(bestDay)
    candidates.remove(bestDay)

  periods = calculatePeriods(selected, weekends, holidays)
  stats = calculateStats(periods, selected)

  return { selectedDays: selected, periods, stats }
```

### Detailed Steps

#### Step 1: Build Candidate Days

```typescript
function buildCandidates(inputs: OptimizationInputs): Date[] {
  const { year, optimizationPeriod, holidays, alreadySetDays } = inputs;

  // Get all days in year
  const allDays = eachDayOfYear(year);

  // Determine period start
  let startDate: Date;
  if (optimizationPeriod.type === 'whole-year') {
    startDate = startOfYear(year);
  } else if (optimizationPeriod.type === 'from-today') {
    startDate = new Date();
  } else {
    startDate = optimizationPeriod.startDate!;
  }

  // Filter candidates
  return allDays.filter(day => {
    // Must be within period
    if (day < startDate || day > endOfYear(year)) return false;

    // Must not be weekend
    if (isWeekend(day)) return false;

    // Must not be holiday
    if (holidays.some(h => isSameDay(h.date, day) && h.isEnabled)) return false;

    // Must not be already set
    if (alreadySetDays.some(a => isSameDay(a, day))) return false;

    return true;
  });
}
```

#### Step 2: Score Candidates

**Scoring Function** calculates how many consecutive days off are gained by selecting a candidate day.

```typescript
function scoreCandidate(
  candidate: Date,
  selected: Date[],
  alreadySet: Date[],
  weekends: Date[],
  holidays: Date[],
  constraint?: Constraint
): DayScore {
  const allOffDays = [...selected, ...alreadySet, ...weekends, ...holidays];

  // Count consecutive days if we add this candidate
  const consecutiveBefore = countConsecutiveBefore(candidate, allOffDays);
  const consecutiveAfter = countConsecutiveAfter(candidate, allOffDays);

  // Total consecutive days gained
  const consecutiveDaysGained = 1 + consecutiveBefore + consecutiveAfter;

  // Base score
  let score = consecutiveDaysGained;

  // Bonus for bridge days (connecting two separate off periods)
  if (consecutiveBefore > 0 && consecutiveAfter > 0) {
    score += 5; // Bridges two periods - highly valuable
  }

  // Bonus for extending existing vacation
  if (consecutiveBefore > 0 || consecutiveAfter > 0) {
    score += 2; // Extends a period - valuable
  }

  // Bonus for constraint satisfaction
  if (constraint) {
    if (isWithinRange(candidate, constraint.startDate, constraint.endDate)) {
      score += 3; // Helps satisfy constraint
    }
  }

  // Penalty for standalone days (no adjacent off days)
  if (consecutiveBefore === 0 && consecutiveAfter === 0) {
    score -= 2; // Inefficient use of vacation day
  }

  return {
    date: candidate,
    score,
    consecutiveDaysGained,
    reasoning: generateScoreReasoning(score, consecutiveDaysGained)
  };
}
```

**Consecutive Day Counting**:

```typescript
function countConsecutiveBefore(date: Date, offDays: Date[]): number {
  let count = 0;
  let current = addDays(date, -1);

  while (offDays.some(d => isSameDay(d, current))) {
    count++;
    current = addDays(current, -1);
  }

  return count;
}

function countConsecutiveAfter(date: Date, offDays: Date[]): number {
  let count = 0;
  let current = addDays(date, 1);

  while (offDays.some(d => isSameDay(d, current))) {
    count++;
    current = addDays(current, 1);
  }

  return count;
}
```

#### Step 3: Greedy Selection

```typescript
function greedySelection(
  candidates: Date[],
  availableDays: number,
  alreadySet: Date[],
  weekends: Date[],
  holidays: Date[],
  constraint?: Constraint
): Date[] {
  const selected: Date[] = [];
  const remaining = [...candidates];

  while (selected.length < availableDays && remaining.length > 0) {
    // Score all remaining candidates
    const scores = remaining.map(candidate =>
      scoreCandidate(candidate, selected, alreadySet, weekends, holidays, constraint)
    );

    // Sort by score descending
    scores.sort((a, b) => b.score - a.score);

    // Select highest scoring day
    const best = scores[0];

    // Check constraint satisfaction
    if (constraint && !willSatisfyConstraint(
      [...selected, best.date],
      remaining.filter(d => !isSameDay(d, best.date)),
      availableDays,
      constraint
    )) {
      // Cannot satisfy constraint with this choice - skip it
      remaining.splice(remaining.indexOf(best.date), 1);
      continue;
    }

    // Add to selected
    selected.push(best.date);
    remaining.splice(remaining.indexOf(best.date), 1);
  }

  return selected;
}
```

#### Step 4: Constraint Validation

```typescript
function willSatisfyConstraint(
  currentSelected: Date[],
  remainingCandidates: Date[],
  totalDays: number,
  constraint: Constraint
): boolean {
  // Count days already selected in constraint range
  const selectedInRange = currentSelected.filter(d =>
    isWithinRange(d, constraint.startDate, constraint.endDate)
  ).length;

  // Count days available in constraint range
  const availableInRange = remainingCandidates.filter(d =>
    isWithinRange(d, constraint.startDate, constraint.endDate)
  ).length;

  // Days we can still select
  const daysLeft = totalDays - currentSelected.length;

  // Can we still meet the constraint?
  const maxPossibleInRange = selectedInRange + Math.min(daysLeft, availableInRange);

  return maxPossibleInRange >= constraint.minDays;
}
```

#### Step 5: Calculate Periods

```typescript
function calculatePeriods(
  selected: Date[],
  alreadySet: Date[],
  weekends: Date[],
  holidays: Date[]
): VacationPeriod[] {
  const allOffDays = [...selected, ...alreadySet, ...weekends, ...holidays];
  allOffDays.sort((a, b) => a.getTime() - b.getTime());

  const periods: VacationPeriod[] = [];
  let currentPeriod: Date[] = [];

  for (let i = 0; i < allOffDays.length; i++) {
    const current = allOffDays[i];

    if (currentPeriod.length === 0) {
      currentPeriod.push(current);
    } else {
      const last = currentPeriod[currentPeriod.length - 1];
      const daysBetween = differenceInDays(current, last);

      if (daysBetween === 1) {
        // Consecutive - add to current period
        currentPeriod.push(current);
      } else {
        // Gap - finish current period and start new one
        if (currentPeriod.length >= 2) {
          periods.push(createPeriod(currentPeriod, selected));
        }
        currentPeriod = [current];
      }
    }
  }

  // Add final period
  if (currentPeriod.length >= 2) {
    periods.push(createPeriod(currentPeriod, selected));
  }

  return periods.sort((a, b) => b.consecutiveDays - a.consecutiveDays);
}

function createPeriod(days: Date[], selectedDays: Date[]): VacationPeriod {
  const start = days[0];
  const end = days[days.length - 1];
  const totalDays = days.length;

  // Count vacation days used (workdays that are not weekends/holidays)
  const vacationDaysUsed = days.filter(day =>
    selectedDays.some(s => isSameDay(s, day))
  ).length;

  return {
    start,
    end,
    totalDays,
    vacationDaysUsed,
    consecutiveDays: totalDays
  };
}
```

#### Step 6: Calculate Stats

```typescript
function calculateStats(
  periods: VacationPeriod[],
  selected: Date[],
  availableDays: number
): OptimizationStats {
  const vacationDaysUsed = selected.length;
  const vacationDaysRemaining = availableDays - vacationDaysUsed;
  const numberOfPeriods = periods.length;

  const averagePeriodLength = periods.length > 0
    ? periods.reduce((sum, p) => sum + p.consecutiveDays, 0) / periods.length
    : 0;

  // Efficiency: total consecutive days / vacation days used
  const totalConsecutiveDays = periods.reduce((sum, p) => sum + p.consecutiveDays, 0);
  const efficiencyScore = vacationDaysUsed > 0
    ? totalConsecutiveDays / vacationDaysUsed
    : 0;

  return {
    vacationDaysUsed,
    vacationDaysRemaining,
    numberOfPeriods,
    averagePeriodLength,
    efficiencyScore
  };
}
```

## Example Walkthrough

### Scenario
- **Year**: 2026
- **Available vacation days**: 10
- **Holidays**: Easter (April 3-6), May 1, May 17, Christmas (Dec 25-26)
- **Already-set**: None
- **Period**: Whole year
- **Constraint**: Must take 5 days in June-August

### Execution

**Candidates**: All workdays in 2026 except weekends and holidays (~250 days)

**Iteration 1**:
- Score all candidates
- Friday before Easter (April 2) scores highest:
  - Bridges Thursday (workday) to Easter weekend (4 days)
  - Consecutive days gained: 5 (Fri-Tue)
  - Score: 5 + 5 (bridge bonus) = 10
- Select: April 2

**Iteration 2**:
- Rescore remaining candidates
- Monday after Easter (April 7) scores high:
  - Extends Easter period
  - Consecutive days gained: 8 (Thu-Sun)
  - Score: 8 + 2 (extend bonus) = 10
- Select: April 7

**Iteration 3-10**:
- Continue selecting highest-scoring days
- Ensure constraint: 5 days in June-Aug
- Likely selections:
  - Days bridging weekends in summer
  - Days before/after Constitution Day (May 17)
  - Days around Christmas

**Result**:
- 10 vacation days used
- 3-4 vacation periods created
- Longest period: ~9 consecutive days
- Efficiency score: ~3.5 (35 consecutive days / 10 vacation days)

## Complexity Analysis

### Time Complexity
- **Build candidates**: O(365) = O(1) (constant year size)
- **Greedy selection**: O(d × n) where d = vacation days, n = candidates
  - Each iteration: score all candidates O(n), select best O(n log n)
  - d iterations
  - Total: O(d × n log n)
- **Calculate periods**: O(n log n) for sorting
- **Overall**: O(d × n log n) ≈ O(10 × 250 × 8) = O(20,000)

### Space Complexity
- **Candidates**: O(n) ≈ 250 dates
- **Selected**: O(d) ≈ 10 dates
- **Scores**: O(n) ≈ 250 scores
- **Overall**: O(n) ≈ O(250)

### Performance
- Expected runtime: < 100ms on modern browsers
- No optimization needed for MVP

## Edge Cases

### No Vacation Days
```typescript
if (availableDays === 0) {
  return { optimizedDays: [], periods: [], stats: defaultStats };
}
```

### Impossible Constraint
```typescript
// Check if constraint is satisfiable
const candidatesInRange = candidates.filter(d =>
  isWithinRange(d, constraint.startDate, constraint.endDate)
);

if (candidatesInRange.length < constraint.minDays) {
  throw new ConstraintError(
    `Cannot take ${constraint.minDays} days in specified range. ` +
    `Only ${candidatesInRange.length} workdays available.`
  );
}
```

### All Days Already Set
```typescript
if (candidates.length === 0) {
  return {
    optimizedDays: [],
    periods: calculatePeriods(alreadySetDays, weekends, holidays),
    stats: calculateStats([], alreadySetDays, 0)
  };
}
```

### Leap Year
- Handled by `eachDayOfYear(year)` from date-fns
- February 29 included automatically for leap years

## Algorithm Alternatives Considered

### 1. Dynamic Programming
**Approach**: DP[i][j] = max consecutive days using first i candidates and j vacation days

**Pros**:
- Optimal solution guaranteed
- Can handle complex constraints

**Cons**:
- O(n × d × k) time where k = states
- Much more complex
- Overkill for this problem

**Decision**: Greedy is good enough

### 2. Branch and Bound
**Approach**: Exhaustive search with pruning

**Pros**:
- Optimal solution
- Can prune bad branches early

**Cons**:
- Still exponential worst-case
- Complex implementation
- Slower than greedy for typical input

**Decision**: Not needed

### 3. Simulated Annealing
**Approach**: Randomized optimization with cooling schedule

**Pros**:
- Can escape local optima
- Good for complex constraint satisfaction

**Cons**:
- Non-deterministic
- Requires tuning parameters
- Overkill for this problem

**Decision**: Too complex

## Future Enhancements

### Multiple Strategies
- **Most periods**: Maximize number of vacation chunks
- **Longest single period**: Maximize one vacation length
- **Balanced**: Mix of long and short periods

### Constraint Types
- **Avoid periods**: Don't take vacation during certain dates
- **Prefer certain months**: Bonus for summer/winter
- **Max consecutive**: Limit longest vacation period

### Performance
- **Web Worker**: Move optimization to background thread
- **Memoization**: Cache identical inputs
- **Incremental**: Recalculate only when inputs change
