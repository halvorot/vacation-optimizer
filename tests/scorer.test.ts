/**
 * Unit tests for scoring functions
 */

import { describe, it, expect } from 'vitest';
import { scoreCandidate, scoreAllCandidates } from '../src/lib/optimizer/scorer';
import type { Constraint } from '../src/types';

describe('scoreCandidate', () => {
  it('should score standalone day with penalty', () => {
    // Arrange
    const candidate = new Date(2024, 6, 15);
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends: Date[] = [];
    const holidays: Date[] = [];

    // Act
    const score = scoreCandidate(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    expect(score.consecutiveDaysGained).toBe(1);
    expect(score.score).toBeLessThan(1); // Penalty applied
    expect(score.reasoning).toContain('standalone day');
  });

  it('should score day that extends vacation', () => {
    // Arrange
    const candidate = new Date(2024, 6, 15);
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends = [new Date(2024, 6, 16)]; // Adjacent weekend
    const holidays: Date[] = [];

    // Act
    const score = scoreCandidate(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    expect(score.consecutiveDaysGained).toBe(2);
    expect(score.score).toBeGreaterThan(2); // Bonus applied
    expect(score.reasoning).toContain('extends existing vacation');
  });

  it('should score bridge day with bonus', () => {
    // Arrange
    const candidate = new Date(2024, 6, 15);
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends = [
      new Date(2024, 6, 14), // Before
      new Date(2024, 6, 16), // After
    ];
    const holidays: Date[] = [];

    // Act
    const score = scoreCandidate(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    expect(score.consecutiveDaysGained).toBe(3);
    expect(score.score).toBeGreaterThan(3); // Bridge bonus applied
    expect(score.reasoning).toContain('bridges two periods');
  });

  it('should count consecutive days before', () => {
    // Arrange
    const candidate = new Date(2024, 6, 15);
    const selected = [
      new Date(2024, 6, 13),
      new Date(2024, 6, 14),
    ];
    const alreadySet: Date[] = [];
    const weekends: Date[] = [];
    const holidays: Date[] = [];

    // Act
    const score = scoreCandidate(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    expect(score.consecutiveDaysGained).toBe(3);
  });

  it('should count consecutive days after', () => {
    // Arrange
    const candidate = new Date(2024, 6, 15);
    const selected = [
      new Date(2024, 6, 16),
      new Date(2024, 6, 17),
    ];
    const alreadySet: Date[] = [];
    const weekends: Date[] = [];
    const holidays: Date[] = [];

    // Act
    const score = scoreCandidate(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    expect(score.consecutiveDaysGained).toBe(3);
  });

  it('should consider already set days', () => {
    // Arrange
    const candidate = new Date(2024, 6, 15);
    const selected: Date[] = [];
    const alreadySet = [
      new Date(2024, 6, 14),
      new Date(2024, 6, 16),
    ];
    const weekends: Date[] = [];
    const holidays: Date[] = [];

    // Act
    const score = scoreCandidate(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    expect(score.consecutiveDaysGained).toBe(3);
    expect(score.reasoning).toContain('bridges two periods');
  });

  it('should consider holidays', () => {
    // Arrange
    const candidate = new Date(2024, 6, 15);
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends: Date[] = [];
    const holidays = [new Date(2024, 6, 16)];

    // Act
    const score = scoreCandidate(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    expect(score.consecutiveDaysGained).toBe(2);
  });

  it('should add bonus for constraint satisfaction', () => {
    // Arrange
    const candidate = new Date(2024, 6, 15);
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends: Date[] = [];
    const holidays: Date[] = [];
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 5,
      description: 'Must take 5 days in July',
    };

    // Act
    const score = scoreCandidate(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays,
      [constraint]
    );

    // Assert
    expect(score.reasoning).toContain('helps satisfy constraint');
  });

  it('should not add constraint bonus for day outside range', () => {
    // Arrange
    const candidate = new Date(2024, 5, 15); // June, not July
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends: Date[] = [];
    const holidays: Date[] = [];
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 5,
      description: 'Must take 5 days in July',
    };

    // Act
    const score = scoreCandidate(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays,
      [constraint]
    );

    // Assert
    expect(score.reasoning).not.toContain('helps satisfy constraint');
  });

  it('should calculate complex bridge scenario', () => {
    // Arrange
    const candidate = new Date(2024, 6, 18); // Thursday
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends = [
      new Date(2024, 6, 20), // Saturday
      new Date(2024, 6, 21), // Sunday
    ];
    const holidays = [new Date(2024, 6, 19)]; // Friday

    // Act
    const score = scoreCandidate(
      candidate,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    expect(score.consecutiveDaysGained).toBe(4); // Thu + Fri + Sat + Sun
  });
});

describe('scoreAllCandidates', () => {
  it('should score all candidates', () => {
    // Arrange
    const candidates = [
      new Date(2024, 6, 15),
      new Date(2024, 6, 16),
      new Date(2024, 6, 17),
    ];
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends: Date[] = [];
    const holidays: Date[] = [];

    // Act
    const scores = scoreAllCandidates(
      candidates,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    expect(scores).toHaveLength(3);
    scores.forEach((score) => {
      expect(score).toHaveProperty('date');
      expect(score).toHaveProperty('score');
      expect(score).toHaveProperty('consecutiveDaysGained');
      expect(score).toHaveProperty('reasoning');
    });
  });

  it('should sort by score descending', () => {
    // Arrange
    const candidates = [
      new Date(2024, 6, 15), // Standalone
      new Date(2024, 6, 17), // Adjacent to weekend
    ];
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends = [new Date(2024, 6, 18)];
    const holidays: Date[] = [];

    // Act
    const scores = scoreAllCandidates(
      candidates,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    expect(scores[0].date.getDate()).toBe(17); // Better score
    expect(scores[1].date.getDate()).toBe(15); // Worse score
    expect(scores[0].score).toBeGreaterThan(scores[1].score);
  });

  it('should handle empty candidates', () => {
    // Arrange
    const candidates: Date[] = [];
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends: Date[] = [];
    const holidays: Date[] = [];

    // Act
    const scores = scoreAllCandidates(
      candidates,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    expect(scores).toHaveLength(0);
  });

  it('should use consecutive days as tiebreaker', () => {
    // Arrange
    const candidate1 = new Date(2024, 6, 15);
    const candidate2 = new Date(2024, 6, 16);
    const candidates = [candidate1, candidate2];
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends = [
      new Date(2024, 6, 17), // Makes candidate2 gain 2 consecutive
    ];
    const holidays: Date[] = [];

    // Act
    const scores = scoreAllCandidates(
      candidates,
      selected,
      alreadySet,
      weekends,
      holidays
    );

    // Assert
    // Both might have similar scores, but candidate2 should rank higher
    const score1 = scores.find((s) => s.date.getDate() === 15);
    const score2 = scores.find((s) => s.date.getDate() === 16);
    expect(score2!.consecutiveDaysGained).toBeGreaterThan(score1!.consecutiveDaysGained);
  });

  it('should apply constraint bonus to candidates in range', () => {
    // Arrange
    const candidates = [
      new Date(2024, 6, 15), // In range
      new Date(2024, 5, 15), // Out of range
    ];
    const selected: Date[] = [];
    const alreadySet: Date[] = [];
    const weekends: Date[] = [];
    const holidays: Date[] = [];
    const constraint: Constraint = {
      id: 'test-constraint',
      type: 'must-take',
      startDate: new Date(2024, 6, 1),
      endDate: new Date(2024, 6, 31),
      minDays: 5,
      description: 'Must take 5 days in July',
    };

    // Act
    const scores = scoreAllCandidates(
      candidates,
      selected,
      alreadySet,
      weekends,
      holidays,
      [constraint]
    );

    // Assert
    const julyScore = scores.find((s) => s.date.getMonth() === 6);
    const juneScore = scores.find((s) => s.date.getMonth() === 5);
    expect(julyScore!.reasoning).toContain('helps satisfy constraint');
    expect(juneScore!.reasoning).not.toContain('helps satisfy constraint');
  });
});
