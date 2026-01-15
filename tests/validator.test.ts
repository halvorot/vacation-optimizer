/**
 * Unit tests for constraint validation
 */

import { describe, it, expect } from 'vitest';
import {
  willSatisfyConstraint,
  validateConstraintSatisfied,
  validateConstraintAchievable,
  removeCandidate,
} from '../src/lib/optimizer/validator';
import { ConstraintError } from '../src/types';
import type { Constraint } from '../src/types';

describe('willSatisfyConstraint', () => {
  it('should return true when no constraint exists', () => {
    // Arrange
    const currentSelected: Date[] = [];
    const remainingCandidates: Date[] = [];
    const totalAvailableDays = 10;
    const constraint = null;

    // Act
    const result = willSatisfyConstraint(
      currentSelected,
      remainingCandidates,
      totalAvailableDays,
      constraint!
    );

    // Assert
    expect(result).toBe(true);
  });

  it('should return true when constraint can be satisfied', () => {
    // Arrange
    const currentSelected: Date[] = [];
    const remainingCandidates = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 6, 3),
      new Date(2024, 6, 4),
      new Date(2024, 6, 5),
    ];
    const totalAvailableDays = 10;
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 3,
      description: 'Must take 3 days in July',
    };

    // Act
    const result = willSatisfyConstraint(
      currentSelected,
      remainingCandidates,
      totalAvailableDays,
      constraint
    );

    // Assert
    expect(result).toBe(true);
  });

  it('should return false when not enough days available in range', () => {
    // Arrange
    const currentSelected: Date[] = [];
    const remainingCandidates = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
    ];
    const totalAvailableDays = 10;
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 5,
      description: 'Must take 5 days in July',
    };

    // Act
    const result = willSatisfyConstraint(
      currentSelected,
      remainingCandidates,
      totalAvailableDays,
      constraint
    );

    // Assert
    expect(result).toBe(false);
  });

  it('should return false when not enough days left to select', () => {
    // Arrange
    const currentSelected = [
      new Date(2024, 5, 1),
      new Date(2024, 5, 2),
      new Date(2024, 5, 3),
      new Date(2024, 5, 4),
      new Date(2024, 5, 5),
      new Date(2024, 5, 6),
      new Date(2024, 5, 7),
      new Date(2024, 5, 8),
    ];
    const remainingCandidates = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 6, 3),
      new Date(2024, 6, 4),
      new Date(2024, 6, 5),
    ];
    const totalAvailableDays = 10; // Only 2 days left to select
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 3,
      description: 'Must take 3 days in July',
    };

    // Act
    const result = willSatisfyConstraint(
      currentSelected,
      remainingCandidates,
      totalAvailableDays,
      constraint
    );

    // Assert
    expect(result).toBe(false);
  });

  it('should count already selected days in range', () => {
    // Arrange
    const currentSelected = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
    ];
    const remainingCandidates = [
      new Date(2024, 6, 3),
    ];
    const totalAvailableDays = 10;
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 3,
      description: 'Must take 3 days in July',
    };

    // Act
    const result = willSatisfyConstraint(
      currentSelected,
      remainingCandidates,
      totalAvailableDays,
      constraint
    );

    // Assert
    expect(result).toBe(true);
  });

  it('should handle constraint already satisfied', () => {
    // Arrange
    const currentSelected = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 6, 3),
    ];
    const remainingCandidates: Date[] = [];
    const totalAvailableDays = 10;
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 3,
      description: 'Must take 3 days in July',
    };

    // Act
    const result = willSatisfyConstraint(
      currentSelected,
      remainingCandidates,
      totalAvailableDays,
      constraint
    );

    // Assert
    expect(result).toBe(true);
  });
});

describe('validateConstraintSatisfied', () => {
  it('should return true when no constraint exists', () => {
    // Arrange
    const selected: Date[] = [];
    const constraint = null;

    // Act
    const result = validateConstraintSatisfied(selected, constraint!);

    // Assert
    expect(result).toBe(true);
  });

  it('should return true when constraint is satisfied', () => {
    // Arrange
    const selected = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 6, 3),
    ];
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 3,
      description: 'Must take 3 days in July',
    };

    // Act
    const result = validateConstraintSatisfied(selected, constraint);

    // Assert
    expect(result).toBe(true);
  });

  it('should return false when constraint is not satisfied', () => {
    // Arrange
    const selected = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
    ];
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 3,
      description: 'Must take 3 days in July',
    };

    // Act
    const result = validateConstraintSatisfied(selected, constraint);

    // Assert
    expect(result).toBe(false);
  });

  it('should return true when more than minimum days selected', () => {
    // Arrange
    const selected = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 6, 3),
      new Date(2024, 6, 4),
      new Date(2024, 6, 5),
    ];
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 3,
      description: 'Must take 3 days in July',
    };

    // Act
    const result = validateConstraintSatisfied(selected, constraint);

    // Assert
    expect(result).toBe(true);
  });

  it('should not count days outside constraint range', () => {
    // Arrange
    const selected = [
      new Date(2024, 5, 30),
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 7, 1),
    ];
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 3,
      description: 'Must take 3 days in July',
    };

    // Act
    const result = validateConstraintSatisfied(selected, constraint);

    // Assert
    expect(result).toBe(false); // Only 2 days in July
  });
});

describe('validateConstraintAchievable', () => {
  it('should not throw when constraint is achievable', () => {
    // Arrange
    const candidates = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 6, 3),
      new Date(2024, 6, 4),
      new Date(2024, 6, 5),
    ];
    const availableDays = 10;
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 3,
      description: 'Must take 3 days in July',
    };

    // Act & Assert
    expect(() => {
      validateConstraintAchievable(candidates, availableDays, constraint);
    }).not.toThrow();
  });

  it('should throw when not enough candidates in range', () => {
    // Arrange
    const candidates = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
    ];
    const availableDays = 10;
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 5,
      description: 'Must take 5 days in July',
    };

    // Act & Assert
    expect(() => {
      validateConstraintAchievable(candidates, availableDays, constraint);
    }).toThrow(ConstraintError);
    expect(() => {
      validateConstraintAchievable(candidates, availableDays, constraint);
    }).toThrow('Only 2 workdays available');
  });

  it('should throw when not enough vacation days available', () => {
    // Arrange
    const candidates = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 6, 3),
      new Date(2024, 6, 4),
      new Date(2024, 6, 5),
    ];
    const availableDays = 2;
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 5,
      description: 'Must take 5 days in July',
    };

    // Act & Assert
    expect(() => {
      validateConstraintAchievable(candidates, availableDays, constraint);
    }).toThrow(ConstraintError);
    expect(() => {
      validateConstraintAchievable(candidates, availableDays, constraint);
    }).toThrow('only 2 vacation days available');
  });

  it('should not count candidates outside constraint range', () => {
    // Arrange
    const candidates = [
      new Date(2024, 5, 30),
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 7, 1),
    ];
    const availableDays = 10;
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 3,
      description: 'Must take 3 days in July',
    };

    // Act & Assert
    expect(() => {
      validateConstraintAchievable(candidates, availableDays, constraint);
    }).toThrow(ConstraintError);
  });
});

describe('removeCandidate', () => {
  it('should remove candidate from list', () => {
    // Arrange
    const candidates = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 6, 3),
    ];
    const toRemove = new Date(2024, 6, 2);

    // Act
    const result = removeCandidate(candidates, toRemove);

    // Assert
    expect(result).toHaveLength(2);
    expect(result.some((d) => d.getDate() === 2)).toBe(false);
  });

  it('should not modify original list', () => {
    // Arrange
    const candidates = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 6, 3),
    ];
    const originalLength = candidates.length;
    const toRemove = new Date(2024, 6, 2);

    // Act
    removeCandidate(candidates, toRemove);

    // Assert
    expect(candidates).toHaveLength(originalLength);
  });

  it('should return same list when candidate not found', () => {
    // Arrange
    const candidates = [
      new Date(2024, 6, 1),
      new Date(2024, 6, 2),
      new Date(2024, 6, 3),
    ];
    const toRemove = new Date(2024, 6, 10);

    // Act
    const result = removeCandidate(candidates, toRemove);

    // Assert
    expect(result).toHaveLength(3);
  });

  it('should handle empty list', () => {
    // Arrange
    const candidates: Date[] = [];
    const toRemove = new Date(2024, 6, 1);

    // Act
    const result = removeCandidate(candidates, toRemove);

    // Assert
    expect(result).toHaveLength(0);
  });
});
