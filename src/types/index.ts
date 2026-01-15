/**
 * Central export for all type definitions
 */

// Calendar types
export type {
  CalendarDay,
  CalendarMonth,
  VacationPeriod,
} from './calendar';

// Input types
export type {
  Holiday,
  OptimizationPeriodType,
  OptimizationPeriod,
  Constraint,
  OptimizationInputs,
  DragState,
  SelectionMenuState,
} from './inputs';

// Optimization types
export type {
  OptimizationResult,
  OptimizationStats,
  DayScore,
  VacationCluster,
} from './optimization';

export {
  ConstraintError,
  OptimizationError,
} from './optimization';

// UI language type
export type Language = 'no' | 'en';
