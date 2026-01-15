/**
 * Unit tests for date utilities
 */

import { describe, it, expect } from 'vitest';
import {
  normalizeDate,
  isWeekend,
  isSameDay,
  addDays,
  subtractDays,
  startOfYear,
  endOfYear,
  eachDayOfYear,
  eachDayOfMonth,
  differenceInDays,
  isWithinRange,
  getMonthName,
  getDayName,
  getShortDayName,
  countConsecutiveBefore,
  countConsecutiveAfter,
  getYearFromDate,
  getMonthFromDate,
  createDate,
  isLeapYear,
  getDaysInMonth,
  getDaysInYear,
} from '../src/lib/calendar/dateUtils';

describe('normalizeDate', () => {
  it('should normalize date to midnight', () => {
    // Arrange
    const date = new Date(2024, 5, 15, 14, 30, 45, 123);

    // Act
    const normalized = normalizeDate(date);

    // Assert
    expect(normalized.getHours()).toBe(0);
    expect(normalized.getMinutes()).toBe(0);
    expect(normalized.getSeconds()).toBe(0);
    expect(normalized.getMilliseconds()).toBe(0);
  });

  it('should preserve date components', () => {
    // Arrange
    const date = new Date(2024, 5, 15, 14, 30, 45);

    // Act
    const normalized = normalizeDate(date);

    // Assert
    expect(normalized.getFullYear()).toBe(2024);
    expect(normalized.getMonth()).toBe(5);
    expect(normalized.getDate()).toBe(15);
  });
});

describe('isWeekend', () => {
  it('should return true for Saturday', () => {
    // Arrange
    const saturday = new Date(2024, 0, 6); // Jan 6, 2024 is Saturday

    // Act & Assert
    expect(isWeekend(saturday)).toBe(true);
  });

  it('should return true for Sunday', () => {
    // Arrange
    const sunday = new Date(2024, 0, 7); // Jan 7, 2024 is Sunday

    // Act & Assert
    expect(isWeekend(sunday)).toBe(true);
  });

  it('should return false for weekdays', () => {
    // Arrange
    const monday = new Date(2024, 0, 8);
    const wednesday = new Date(2024, 0, 10);
    const friday = new Date(2024, 0, 12);

    // Act & Assert
    expect(isWeekend(monday)).toBe(false);
    expect(isWeekend(wednesday)).toBe(false);
    expect(isWeekend(friday)).toBe(false);
  });
});

describe('isSameDay', () => {
  it('should return true for same day', () => {
    // Arrange
    const date1 = new Date(2024, 5, 15, 10, 0, 0);
    const date2 = new Date(2024, 5, 15, 18, 30, 0);

    // Act & Assert
    expect(isSameDay(date1, date2)).toBe(true);
  });

  it('should return false for different days', () => {
    // Arrange
    const date1 = new Date(2024, 5, 15);
    const date2 = new Date(2024, 5, 16);

    // Act & Assert
    expect(isSameDay(date1, date2)).toBe(false);
  });

  it('should return false for different months', () => {
    // Arrange
    const date1 = new Date(2024, 5, 15);
    const date2 = new Date(2024, 6, 15);

    // Act & Assert
    expect(isSameDay(date1, date2)).toBe(false);
  });
});

describe('addDays', () => {
  it('should add days correctly', () => {
    // Arrange
    const date = new Date(2024, 5, 15);

    // Act
    const result = addDays(date, 5);

    // Assert
    expect(result.getDate()).toBe(20);
    expect(result.getMonth()).toBe(5);
    expect(result.getFullYear()).toBe(2024);
  });

  it('should handle month boundaries', () => {
    // Arrange
    const date = new Date(2024, 5, 28);

    // Act
    const result = addDays(date, 5);

    // Assert
    expect(result.getDate()).toBe(3);
    expect(result.getMonth()).toBe(6);
  });

  it('should handle year boundaries', () => {
    // Arrange
    const date = new Date(2024, 11, 30);

    // Act
    const result = addDays(date, 5);

    // Assert
    expect(result.getDate()).toBe(4);
    expect(result.getMonth()).toBe(0);
    expect(result.getFullYear()).toBe(2025);
  });

  it('should normalize the result', () => {
    // Arrange
    const date = new Date(2024, 5, 15, 14, 30, 0);

    // Act
    const result = addDays(date, 1);

    // Assert
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
  });
});

describe('subtractDays', () => {
  it('should subtract days correctly', () => {
    // Arrange
    const date = new Date(2024, 5, 15);

    // Act
    const result = subtractDays(date, 5);

    // Assert
    expect(result.getDate()).toBe(10);
    expect(result.getMonth()).toBe(5);
  });

  it('should handle month boundaries', () => {
    // Arrange
    const date = new Date(2024, 6, 3);

    // Act
    const result = subtractDays(date, 5);

    // Assert
    expect(result.getDate()).toBe(28);
    expect(result.getMonth()).toBe(5);
  });

  it('should handle year boundaries', () => {
    // Arrange
    const date = new Date(2024, 0, 3);

    // Act
    const result = subtractDays(date, 5);

    // Assert
    expect(result.getDate()).toBe(29);
    expect(result.getMonth()).toBe(11);
    expect(result.getFullYear()).toBe(2023);
  });
});

describe('startOfYear', () => {
  it('should return January 1st at midnight', () => {
    // Arrange & Act
    const result = startOfYear(2024);

    // Assert
    expect(result.getFullYear()).toBe(2024);
    expect(result.getMonth()).toBe(0);
    expect(result.getDate()).toBe(1);
    expect(result.getHours()).toBe(0);
  });
});

describe('endOfYear', () => {
  it('should return December 31st at midnight', () => {
    // Arrange & Act
    const result = endOfYear(2024);

    // Assert
    expect(result.getFullYear()).toBe(2024);
    expect(result.getMonth()).toBe(11);
    expect(result.getDate()).toBe(31);
    expect(result.getHours()).toBe(0);
  });
});

describe('eachDayOfYear', () => {
  it('should return 365 days for non-leap year', () => {
    // Arrange & Act
    const days = eachDayOfYear(2023);

    // Assert
    expect(days).toHaveLength(365);
  });

  it('should return 366 days for leap year', () => {
    // Arrange & Act
    const days = eachDayOfYear(2024);

    // Assert
    expect(days).toHaveLength(366);
  });

  it('should start with January 1st', () => {
    // Arrange & Act
    const days = eachDayOfYear(2024);

    // Assert
    const first = days[0];
    expect(first.getFullYear()).toBe(2024);
    expect(first.getMonth()).toBe(0);
    expect(first.getDate()).toBe(1);
  });

  it('should end with December 31st', () => {
    // Arrange & Act
    const days = eachDayOfYear(2024);

    // Assert
    const last = days[days.length - 1];
    expect(last.getFullYear()).toBe(2024);
    expect(last.getMonth()).toBe(11);
    expect(last.getDate()).toBe(31);
  });
});

describe('eachDayOfMonth', () => {
  it('should return correct days for January', () => {
    // Arrange & Act
    const days = eachDayOfMonth(2024, 0);

    // Assert
    expect(days).toHaveLength(31);
  });

  it('should return correct days for February in leap year', () => {
    // Arrange & Act
    const days = eachDayOfMonth(2024, 1);

    // Assert
    expect(days).toHaveLength(29);
  });

  it('should return correct days for February in non-leap year', () => {
    // Arrange & Act
    const days = eachDayOfMonth(2023, 1);

    // Assert
    expect(days).toHaveLength(28);
  });

  it('should return correct days for April (30 days)', () => {
    // Arrange & Act
    const days = eachDayOfMonth(2024, 3);

    // Assert
    expect(days).toHaveLength(30);
  });
});

describe('differenceInDays', () => {
  it('should calculate difference correctly', () => {
    // Arrange
    const date1 = new Date(2024, 5, 15);
    const date2 = new Date(2024, 5, 10);

    // Act
    const diff = differenceInDays(date1, date2);

    // Assert
    expect(diff).toBe(5);
  });

  it('should handle negative differences', () => {
    // Arrange
    const date1 = new Date(2024, 5, 10);
    const date2 = new Date(2024, 5, 15);

    // Act
    const diff = differenceInDays(date1, date2);

    // Assert
    expect(diff).toBe(-5);
  });

  it('should ignore time components', () => {
    // Arrange
    const date1 = new Date(2024, 5, 15, 23, 59, 59);
    const date2 = new Date(2024, 5, 15, 0, 0, 1);

    // Act
    const diff = differenceInDays(date1, date2);

    // Assert
    expect(diff).toBe(0);
  });
});

describe('isWithinRange', () => {
  it('should return true for date within range', () => {
    // Arrange
    const date = new Date(2024, 5, 15);
    const start = new Date(2024, 5, 10);
    const end = new Date(2024, 5, 20);

    // Act & Assert
    expect(isWithinRange(date, start, end)).toBe(true);
  });

  it('should return true for date at start boundary', () => {
    // Arrange
    const date = new Date(2024, 5, 10);
    const start = new Date(2024, 5, 10);
    const end = new Date(2024, 5, 20);

    // Act & Assert
    expect(isWithinRange(date, start, end)).toBe(true);
  });

  it('should return true for date at end boundary', () => {
    // Arrange
    const date = new Date(2024, 5, 20);
    const start = new Date(2024, 5, 10);
    const end = new Date(2024, 5, 20);

    // Act & Assert
    expect(isWithinRange(date, start, end)).toBe(true);
  });

  it('should return false for date before range', () => {
    // Arrange
    const date = new Date(2024, 5, 9);
    const start = new Date(2024, 5, 10);
    const end = new Date(2024, 5, 20);

    // Act & Assert
    expect(isWithinRange(date, start, end)).toBe(false);
  });

  it('should return false for date after range', () => {
    // Arrange
    const date = new Date(2024, 5, 21);
    const start = new Date(2024, 5, 10);
    const end = new Date(2024, 5, 20);

    // Act & Assert
    expect(isWithinRange(date, start, end)).toBe(false);
  });
});

describe('countConsecutiveBefore', () => {
  it('should count consecutive days before', () => {
    // Arrange
    const date = new Date(2024, 5, 15);
    const offDays = [
      new Date(2024, 5, 12),
      new Date(2024, 5, 13),
      new Date(2024, 5, 14),
    ];

    // Act
    const count = countConsecutiveBefore(date, offDays);

    // Assert
    expect(count).toBe(3);
  });

  it('should return 0 when no consecutive days before', () => {
    // Arrange
    const date = new Date(2024, 5, 15);
    const offDays = [new Date(2024, 5, 12), new Date(2024, 5, 17)];

    // Act
    const count = countConsecutiveBefore(date, offDays);

    // Assert
    expect(count).toBe(0);
  });

  it('should handle empty off days', () => {
    // Arrange
    const date = new Date(2024, 5, 15);
    const offDays: Date[] = [];

    // Act
    const count = countConsecutiveBefore(date, offDays);

    // Assert
    expect(count).toBe(0);
  });

  it('should stop at gap in sequence', () => {
    // Arrange
    const date = new Date(2024, 5, 15);
    const offDays = [
      new Date(2024, 5, 10),
      new Date(2024, 5, 13),
      new Date(2024, 5, 14),
    ];

    // Act
    const count = countConsecutiveBefore(date, offDays);

    // Assert
    expect(count).toBe(2);
  });
});

describe('countConsecutiveAfter', () => {
  it('should count consecutive days after', () => {
    // Arrange
    const date = new Date(2024, 5, 15);
    const offDays = [
      new Date(2024, 5, 16),
      new Date(2024, 5, 17),
      new Date(2024, 5, 18),
    ];

    // Act
    const count = countConsecutiveAfter(date, offDays);

    // Assert
    expect(count).toBe(3);
  });

  it('should return 0 when no consecutive days after', () => {
    // Arrange
    const date = new Date(2024, 5, 15);
    const offDays = [new Date(2024, 5, 12), new Date(2024, 5, 17)];

    // Act
    const count = countConsecutiveAfter(date, offDays);

    // Assert
    expect(count).toBe(0);
  });

  it('should handle empty off days', () => {
    // Arrange
    const date = new Date(2024, 5, 15);
    const offDays: Date[] = [];

    // Act
    const count = countConsecutiveAfter(date, offDays);

    // Assert
    expect(count).toBe(0);
  });

  it('should stop at gap in sequence', () => {
    // Arrange
    const date = new Date(2024, 5, 15);
    const offDays = [
      new Date(2024, 5, 16),
      new Date(2024, 5, 17),
      new Date(2024, 5, 20),
    ];

    // Act
    const count = countConsecutiveAfter(date, offDays);

    // Assert
    expect(count).toBe(2);
  });
});

describe('createDate', () => {
  it('should create normalized date', () => {
    // Arrange & Act
    const date = createDate(2024, 5, 15);

    // Assert
    expect(date.getFullYear()).toBe(2024);
    expect(date.getMonth()).toBe(5);
    expect(date.getDate()).toBe(15);
    expect(date.getHours()).toBe(0);
  });
});

describe('isLeapYear', () => {
  it('should return true for leap years divisible by 4', () => {
    // Arrange & Act & Assert
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2020)).toBe(true);
  });

  it('should return false for non-leap years', () => {
    // Arrange & Act & Assert
    expect(isLeapYear(2023)).toBe(false);
    expect(isLeapYear(2025)).toBe(false);
  });

  it('should return false for years divisible by 100 but not 400', () => {
    // Arrange & Act & Assert
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2100)).toBe(false);
  });

  it('should return true for years divisible by 400', () => {
    // Arrange & Act & Assert
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(2400)).toBe(true);
  });
});

describe('getDaysInMonth', () => {
  it('should return 31 for January', () => {
    // Arrange & Act
    const days = getDaysInMonth(2024, 0);

    // Assert
    expect(days).toBe(31);
  });

  it('should return 29 for February in leap year', () => {
    // Arrange & Act
    const days = getDaysInMonth(2024, 1);

    // Assert
    expect(days).toBe(29);
  });

  it('should return 28 for February in non-leap year', () => {
    // Arrange & Act
    const days = getDaysInMonth(2023, 1);

    // Assert
    expect(days).toBe(28);
  });

  it('should return 30 for April', () => {
    // Arrange & Act
    const days = getDaysInMonth(2024, 3);

    // Assert
    expect(days).toBe(30);
  });
});

describe('getDaysInYear', () => {
  it('should return 366 for leap year', () => {
    // Arrange & Act
    const days = getDaysInYear(2024);

    // Assert
    expect(days).toBe(366);
  });

  it('should return 365 for non-leap year', () => {
    // Arrange & Act
    const days = getDaysInYear(2023);

    // Assert
    expect(days).toBe(365);
  });
});

describe('getMonthName', () => {
  it('should return month name in English', () => {
    // Arrange & Act
    const name = getMonthName(0, 'en');

    // Assert
    expect(name).toBe('January');
  });

  it('should return month name in Norwegian', () => {
    // Arrange & Act
    const name = getMonthName(0, 'no');

    // Assert
    expect(name).toBe('januar');
  });
});

describe('getDayName', () => {
  it('should return day name in English', () => {
    // Arrange
    const monday = new Date(2024, 0, 8);

    // Act
    const name = getDayName(monday, 'en');

    // Assert
    expect(name).toBe('Monday');
  });
});

describe('getShortDayName', () => {
  it('should return short day name', () => {
    // Arrange
    const monday = new Date(2024, 0, 8);

    // Act
    const name = getShortDayName(monday, 'en');

    // Assert
    expect(name).toBe('Mon');
  });
});

describe('getYearFromDate', () => {
  it('should extract year from date', () => {
    // Arrange
    const date = new Date(2024, 5, 15);

    // Act
    const year = getYearFromDate(date);

    // Assert
    expect(year).toBe(2024);
  });
});

describe('getMonthFromDate', () => {
  it('should extract month from date', () => {
    // Arrange
    const date = new Date(2024, 5, 15);

    // Act
    const month = getMonthFromDate(date);

    // Assert
    expect(month).toBe(5);
  });
});
