/**
 * Unit tests for optimization algorithm
 */

import { describe, it, expect } from 'vitest';
import { optimize } from '../src/lib/optimizer/optimizer';
import { getNorwayHolidays } from '../src/constants/norwayHolidays';
import { OptimizationError, ConstraintError } from '../src/types';
import type { OptimizationInputs, Constraint } from '../src/types';

describe('optimize', () => {
  describe('basic optimization', () => {
    it('should optimize 10 vacation days with no constraints', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 10,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      expect(result.optimizedDays).toHaveLength(10);
      expect(result.periods.length).toBeGreaterThan(0);
      expect(result.stats.vacationDaysUsed).toBe(10);
      expect(result.stats.vacationDaysRemaining).toBe(0);
    });

    it('should maximize utilization (days off per vacation day)', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 5,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      // Efficiency should be > 1 (more days off than vacation days used)
      expect(result.stats.efficiencyScore).toBeGreaterThan(1);
      // With 5 vacation days placed around holidays/weekends, should get at least 3x efficiency
      expect(result.stats.efficiencyScore).toBeGreaterThanOrEqual(3);
      expect(result.longestPeriod).not.toBeNull();
      // Each period should have at least one vacation day
      expect(result.longestPeriod!.vacationDaysUsed).toBeGreaterThanOrEqual(1);
    });

    it('should return sorted optimized days', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 5,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      for (let i = 1; i < result.optimizedDays.length; i++) {
        expect(result.optimizedDays[i].getTime()).toBeGreaterThanOrEqual(
          result.optimizedDays[i - 1].getTime()
        );
      }
    });

    it('should calculate periods correctly', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 10,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      result.periods.forEach((period) => {
        // Periods can be single days (e.g., Friday adjacent to weekend)
        expect(period.totalDays).toBeGreaterThanOrEqual(1);
        expect(period.vacationDaysUsed).toBeGreaterThanOrEqual(0);
        expect(period.vacationDaysUsed).toBeLessThanOrEqual(period.totalDays);
        expect(period.start).toBeDefined();
        expect(period.end).toBeDefined();
        expect(period.end.getTime()).toBeGreaterThanOrEqual(period.start.getTime());
      });
    });

    it('should sort periods by length descending', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 15,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      for (let i = 1; i < result.periods.length; i++) {
        expect(result.periods[i].consecutiveDays).toBeLessThanOrEqual(
          result.periods[i - 1].consecutiveDays
        );
      }
    });
  });

  describe('with constraints', () => {
    it('should satisfy must-take constraint', () => {
      // Arrange
      const constraint: Constraint = {
        id: 'summer-constraint',
        type: 'must-take',
        startDate: new Date(2024, 6, 1), // July 1
        endDate: new Date(2024, 6, 31), // July 31
        minDays: 5,
        description: 'Must take at least 5 days in July',
      };

      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 10,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
        constraints: [constraint],
      };

      // Act
      const result = optimize(inputs);

      // Assert
      const julyDays = result.optimizedDays.filter(
        (d) => d.getMonth() === 6 // July
      );
      expect(julyDays.length).toBeGreaterThanOrEqual(5);
    });

    it('should throw when constraint cannot be satisfied', () => {
      // Arrange
      const constraint: Constraint = {
        id: 'impossible-constraint',
        type: 'must-take',
        startDate: new Date(2024, 6, 1),
        endDate: new Date(2024, 6, 5), // Only 5 days
        minDays: 10, // Need 10 days
        description: 'Impossible constraint',
      };

      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 20,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
        constraints: [constraint],
      };

      // Act & Assert
      expect(() => optimize(inputs)).toThrow(ConstraintError);
    });

    it('should work with constraint and already set days', () => {
      // Arrange
      const constraint: Constraint = {
        id: 'summer-constraint',
        type: 'must-take',
        startDate: new Date(2024, 6, 1),
        endDate: new Date(2024, 6, 31),
        minDays: 3,
        description: 'Must take at least 3 days in July',
      };

      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 10,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [
          new Date(2024, 6, 1), // Already set 1 day in July
        ],
        optimizationPeriod: { type: 'whole-year' },
        constraints: [constraint],
      };

      // Act
      const result = optimize(inputs);

      // Assert
      const julyDays = result.optimizedDays.filter((d) => d.getMonth() === 6);
      expect(julyDays.length).toBeGreaterThanOrEqual(2); // Need at least 2 more
    });
  });

  describe('edge cases', () => {
    it('should throw when 0 vacation days available', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 0,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act & Assert
      expect(() => optimize(inputs)).toThrow(OptimizationError);
      expect(() => optimize(inputs)).toThrow('No vacation days available');
    });

    it('should throw when negative vacation days', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: -5,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act & Assert
      expect(() => optimize(inputs)).toThrow(OptimizationError);
      expect(() => optimize(inputs)).toThrow('Invalid vacation days');
    });

    it('should throw when too many vacation days', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 100,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act & Assert
      expect(() => optimize(inputs)).toThrow(OptimizationError);
      expect(() => optimize(inputs)).toThrow('Invalid vacation days');
    });

    it('should handle very short optimization period', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 10,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: {
          type: 'from-date',
          startDate: new Date(2024, 11, 25), // Near end of year
        },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      expect(result.optimizedDays.length).toBeLessThanOrEqual(10);
    });

    it('should work with all holidays disabled', () => {
      // Arrange
      const holidays = getNorwayHolidays(2024, 'en').map((h) => ({
        ...h,
        isEnabled: false,
      }));

      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 5,
        holidays,
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      expect(result.optimizedDays).toHaveLength(5);
    });

    it('should work with many already set days', () => {
      // Arrange
      const alreadySet = [
        new Date(2024, 0, 2),
        new Date(2024, 0, 3),
        new Date(2024, 0, 4),
        new Date(2024, 0, 5),
        new Date(2024, 0, 8),
        new Date(2024, 0, 9),
        new Date(2024, 0, 10),
      ];

      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 5,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: alreadySet,
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      expect(result.optimizedDays).toHaveLength(5);
      result.optimizedDays.forEach((day) => {
        expect(alreadySet.some((a) => a.getTime() === day.getTime())).toBe(false);
      });
    });
  });

  describe('statistics', () => {
    it('should calculate efficiency score', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 10,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      expect(result.stats.efficiencyScore).toBeGreaterThan(0);
      expect(result.stats.efficiencyScore).toBeGreaterThan(1); // Should always be > 1 due to weekends/holidays
    });

    it('should calculate average period length', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 15,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      expect(result.stats.averagePeriodLength).toBeGreaterThan(0);
      expect(result.stats.numberOfPeriods).toBeGreaterThan(0);
    });

    it('should track remaining vacation days', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 15,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      expect(result.stats.vacationDaysUsed + result.stats.vacationDaysRemaining).toBe(15);
    });
  });

  describe('optimization period', () => {
    it('should optimize whole year', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 10,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      result.optimizedDays.forEach((day) => {
        expect(day.getFullYear()).toBe(2024);
      });
    });

    it('should optimize from specific date', () => {
      // Arrange
      const startDate = new Date(2024, 6, 1); // July 1
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 10,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: {
          type: 'from-date',
          startDate,
        },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      result.optimizedDays.forEach((day) => {
        expect(day.getTime()).toBeGreaterThanOrEqual(startDate.getTime());
      });
    });
  });

  describe('greedy algorithm behavior', () => {
    it('should prefer bridge days over standalone days', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 1,
        holidays: [
          {
            id: 'holiday-1',
            date: new Date(2024, 6, 1),
            name: 'Test Holiday 1',
            isEnabled: true,
            isCustom: false,
          },
          {
            id: 'holiday-2',
            date: new Date(2024, 6, 3),
            name: 'Test Holiday 2',
            isEnabled: true,
            isCustom: false,
          },
        ],
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      // Should pick July 2 to bridge the two holidays
      expect(result.optimizedDays[0].getDate()).toBe(2);
      expect(result.optimizedDays[0].getMonth()).toBe(6);
    });

    it('should not select weekends', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 20,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      result.optimizedDays.forEach((day) => {
        const dayOfWeek = day.getDay();
        expect(dayOfWeek).not.toBe(0); // Not Sunday
        expect(dayOfWeek).not.toBe(6); // Not Saturday
      });
    });

    it('should not select enabled holidays', () => {
      // Arrange
      const holidays = getNorwayHolidays(2024, 'en');
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 20,
        holidays,
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      result.optimizedDays.forEach((day) => {
        const isHoliday = holidays.some(
          (h) => h.isEnabled && h.date.getTime() === day.getTime()
        );
        expect(isHoliday).toBe(false);
      });
    });
  });

  describe('utilization optimization', () => {
    it('should achieve high utilization with strategic placement', () => {
      // Arrange - 3 vacation days should give significant multiplier
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 3,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      // With 3 days strategically placed, should get at least 3x efficiency
      expect(result.stats.efficiencyScore).toBeGreaterThanOrEqual(3);
      expect(result.optimizedDays).toHaveLength(3);
    });

    it('should include already-set days in utilization denominator', () => {
      // Arrange
      const alreadySet = [new Date(2024, 6, 15), new Date(2024, 6, 16)]; // 2 days in July
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 3,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: alreadySet,
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      // vacationDaysUsed should include both optimized (3) + already set (2) = 5
      expect(result.stats.vacationDaysUsed).toBe(5);
      expect(result.optimizedDays).toHaveLength(3);
    });

    it('should count single vacation day adjacent to weekend as period', () => {
      // Arrange - single day on a Friday should create a 3-day period (Fri-Sat-Sun)
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 1,
        holidays: [], // No holidays
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      expect(result.periods.length).toBe(1);
      // A single Friday gives Fri + Sat + Sun = 3 days
      expect(result.periods[0].totalDays).toBeGreaterThanOrEqual(3);
      expect(result.periods[0].vacationDaysUsed).toBe(1);
    });

    it('should use all available vacation days', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 25,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      expect(result.optimizedDays).toHaveLength(25);
      expect(result.stats.vacationDaysRemaining).toBe(0);
    });

    it('should only return periods with vacation days', () => {
      // Arrange
      const inputs: OptimizationInputs = {
        year: 2024,
        availableVacationDays: 5,
        holidays: getNorwayHolidays(2024, 'en'),
        alreadySetDays: [],
        optimizationPeriod: { type: 'whole-year' },
      };

      // Act
      const result = optimize(inputs);

      // Assert
      // Every period should have at least one vacation day
      result.periods.forEach((period) => {
        expect(period.vacationDaysUsed).toBeGreaterThanOrEqual(1);
      });
    });
  });
});
