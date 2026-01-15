/**
 * Input-related type definitions
 */

/**
 * Represents a public holiday or custom holiday
 */
export interface Holiday {
  /** Date of the holiday */
  date: Date;

  /** Name of the holiday (e.g., "Christmas Day", "Første juledag") */
  name: string;

  /** Whether this holiday is enabled/included in calculations */
  isEnabled: boolean;

  /** Whether this is a custom holiday (user-added) or predefined */
  isCustom: boolean;

  /** Unique identifier for the holiday */
  id: string;
}

/**
 * Types of optimization periods
 */
export type OptimizationPeriodType = 'whole-year' | 'from-today' | 'from-date';

/**
 * Defines the period for optimization
 */
export interface OptimizationPeriod {
  /** Type of optimization period */
  type: OptimizationPeriodType;

  /** Start date (only for 'from-date' type) */
  startDate?: Date;
}

/**
 * Represents a constraint that must be satisfied
 */
export interface Constraint {
  /** Unique identifier */
  id: string;

  /** Type of constraint */
  type: 'must-take' | 'avoid';

  /** Start date of constraint period */
  startDate: Date;

  /** End date of constraint period */
  endDate: Date;

  /** Minimum days to take (for 'must-take' type) */
  minDays?: number;

  /** Human-readable description */
  description: string;
}

/**
 * Drag state during selection (no mode - decided after drag completes)
 */
export interface DragState {
  /** Start date */
  startDate: Date;

  /** Current end date (changes as mouse moves) */
  currentEndDate: Date | null;

  /** Start position (for determining if mouse moved) */
  startPosition: { x: number; y: number };

  /** Whether mouse has moved enough to be considered a drag */
  hasMoved: boolean;
}

/**
 * Selection menu state for single day or range selection
 */
export interface SelectionMenuState {
  /** Whether menu is open */
  isOpen: boolean;

  /** Type of selection */
  type: 'single' | 'range';

  /** Single day (for 'single' type) */
  day?: import('./calendar').CalendarDay;

  /** Date range (for 'range' type) */
  startDate?: Date;
  endDate?: Date;

  /** Position for menu */
  position: { x: number; y: number };
}

/**
 * All user inputs for optimization
 */
export interface OptimizationInputs {
  /** Selected year (e.g., 2026) */
  year: number;

  /** All holidays (predefined + custom) */
  holidays: Holiday[];

  /** Days user has already set as vacation */
  alreadySetDays: Date[];

  /** Number of vacation days available to use */
  availableVacationDays: number;

  /** Period to optimize within */
  optimizationPeriod: OptimizationPeriod;

  /** Constraints (can have multiple) */
  constraints?: Constraint[];

  /** Maximum consecutive days in a single vacation period (default: 23) */
  maxPeriodLength?: number;
}
