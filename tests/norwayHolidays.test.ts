/**
 * Unit tests for Norway holidays
 */

import { describe, it, expect } from 'vitest';
import { getNorwayHolidays, getHolidayName } from '../src/constants/norwayHolidays';

describe('getNorwayHolidays', () => {
  describe('fixed holidays', () => {
    it('should include New Years Day', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const newYear = holidays.find((h) => h.name === "New Year's Day");

      // Assert
      expect(newYear).toBeDefined();
      expect(newYear?.date.getMonth()).toBe(0);
      expect(newYear?.date.getDate()).toBe(1);
      expect(newYear?.isEnabled).toBe(true);
      expect(newYear?.isCustom).toBe(false);
    });

    it('should include Labour Day', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const labourDay = holidays.find((h) => h.name === 'Labour Day');

      // Assert
      expect(labourDay).toBeDefined();
      expect(labourDay?.date.getMonth()).toBe(4);
      expect(labourDay?.date.getDate()).toBe(1);
    });

    it('should include Constitution Day', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const constitutionDay = holidays.find((h) => h.name === 'Constitution Day');

      // Assert
      expect(constitutionDay).toBeDefined();
      expect(constitutionDay?.date.getMonth()).toBe(4);
      expect(constitutionDay?.date.getDate()).toBe(17);
    });

    it('should include Christmas Day', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const christmas = holidays.find((h) => h.name === 'Christmas Day');

      // Assert
      expect(christmas).toBeDefined();
      expect(christmas?.date.getMonth()).toBe(11);
      expect(christmas?.date.getDate()).toBe(25);
    });

    it('should include Boxing Day', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const boxingDay = holidays.find((h) => h.name === 'Boxing Day');

      // Assert
      expect(boxingDay).toBeDefined();
      expect(boxingDay?.date.getMonth()).toBe(11);
      expect(boxingDay?.date.getDate()).toBe(26);
    });
  });

  describe('Easter-based holidays', () => {
    it('should calculate Easter correctly for 2024', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const easter = holidays.find((h) => h.name === 'Easter Sunday');

      // Assert
      // Easter 2024 is March 31
      expect(easter).toBeDefined();
      expect(easter?.date.getMonth()).toBe(2); // March
      expect(easter?.date.getDate()).toBe(31);
    });

    it('should calculate Easter correctly for 2025', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2025, 'en');
      const easter = holidays.find((h) => h.name === 'Easter Sunday');

      // Assert
      // Easter 2025 is April 20
      expect(easter).toBeDefined();
      expect(easter?.date.getMonth()).toBe(3); // April
      expect(easter?.date.getDate()).toBe(20);
    });

    it('should calculate Easter correctly for 2026', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2026, 'en');
      const easter = holidays.find((h) => h.name === 'Easter Sunday');

      // Assert
      // Easter 2026 is April 5
      expect(easter).toBeDefined();
      expect(easter?.date.getMonth()).toBe(3); // April
      expect(easter?.date.getDate()).toBe(5);
    });

    it('should calculate Easter correctly for 2027', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2027, 'en');
      const easter = holidays.find((h) => h.name === 'Easter Sunday');

      // Assert
      // Easter 2027 is March 28
      expect(easter).toBeDefined();
      expect(easter?.date.getMonth()).toBe(2); // March
      expect(easter?.date.getDate()).toBe(28);
    });

    it('should calculate Easter correctly for 2028', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2028, 'en');
      const easter = holidays.find((h) => h.name === 'Easter Sunday');

      // Assert
      // Easter 2028 is April 16
      expect(easter).toBeDefined();
      expect(easter?.date.getMonth()).toBe(3); // April
      expect(easter?.date.getDate()).toBe(16);
    });

    it('should calculate Easter correctly for 2029', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2029, 'en');
      const easter = holidays.find((h) => h.name === 'Easter Sunday');

      // Assert
      // Easter 2029 is April 1
      expect(easter).toBeDefined();
      expect(easter?.date.getMonth()).toBe(3); // April
      expect(easter?.date.getDate()).toBe(1);
    });

    it('should calculate Easter correctly for 2030', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2030, 'en');
      const easter = holidays.find((h) => h.name === 'Easter Sunday');

      // Assert
      // Easter 2030 is April 21
      expect(easter).toBeDefined();
      expect(easter?.date.getMonth()).toBe(3); // April
      expect(easter?.date.getDate()).toBe(21);
    });

    it('should include Maundy Thursday (Easter - 3)', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const maundyThursday = holidays.find((h) => h.name === 'Maundy Thursday');

      // Assert
      // Easter 2024 is March 31, so Maundy Thursday is March 28
      expect(maundyThursday).toBeDefined();
      expect(maundyThursday?.date.getMonth()).toBe(2);
      expect(maundyThursday?.date.getDate()).toBe(28);
    });

    it('should include Good Friday (Easter - 2)', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const goodFriday = holidays.find((h) => h.name === 'Good Friday');

      // Assert
      // Easter 2024 is March 31, so Good Friday is March 29
      expect(goodFriday).toBeDefined();
      expect(goodFriday?.date.getMonth()).toBe(2);
      expect(goodFriday?.date.getDate()).toBe(29);
    });

    it('should include Easter Monday (Easter + 1)', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const easterMonday = holidays.find((h) => h.name === 'Easter Monday');

      // Assert
      // Easter 2024 is March 31, so Easter Monday is April 1
      expect(easterMonday).toBeDefined();
      expect(easterMonday?.date.getMonth()).toBe(3);
      expect(easterMonday?.date.getDate()).toBe(1);
    });

    it('should include Ascension Day (Easter + 39)', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const ascension = holidays.find((h) => h.name === 'Ascension Day');

      // Assert
      // Easter 2024 is March 31, so Ascension Day is May 9
      expect(ascension).toBeDefined();
      expect(ascension?.date.getMonth()).toBe(4);
      expect(ascension?.date.getDate()).toBe(9);
    });

    it('should include Whit Sunday (Easter + 49)', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const whitSunday = holidays.find((h) => h.name === 'Whit Sunday');

      // Assert
      // Easter 2024 is March 31, so Whit Sunday is May 19
      expect(whitSunday).toBeDefined();
      expect(whitSunday?.date.getMonth()).toBe(4);
      expect(whitSunday?.date.getDate()).toBe(19);
    });

    it('should include Whit Monday (Easter + 50)', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const whitMonday = holidays.find((h) => h.name === 'Whit Monday');

      // Assert
      // Easter 2024 is March 31, so Whit Monday is May 20
      expect(whitMonday).toBeDefined();
      expect(whitMonday?.date.getMonth()).toBe(4);
      expect(whitMonday?.date.getDate()).toBe(20);
    });
  });

  describe('localization', () => {
    it('should return Norwegian names when locale is "no"', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'no');

      // Assert
      const newYear = holidays.find((h) => h.date.getMonth() === 0 && h.date.getDate() === 1);
      expect(newYear?.name).toBe('Nyttårsdag');

      const constitutionDay = holidays.find((h) => h.date.getMonth() === 4 && h.date.getDate() === 17);
      expect(constitutionDay?.name).toBe('Grunnlovsdag');

      const christmas = holidays.find((h) => h.date.getMonth() === 11 && h.date.getDate() === 25);
      expect(christmas?.name).toBe('Første juledag');
    });

    it('should return English names when locale is "en"', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');

      // Assert
      const newYear = holidays.find((h) => h.date.getMonth() === 0 && h.date.getDate() === 1);
      expect(newYear?.name).toBe("New Year's Day");

      const constitutionDay = holidays.find((h) => h.date.getMonth() === 4 && h.date.getDate() === 17);
      expect(constitutionDay?.name).toBe('Constitution Day');

      const christmas = holidays.find((h) => h.date.getMonth() === 11 && h.date.getDate() === 25);
      expect(christmas?.name).toBe('Christmas Day');
    });

    it('should return Norwegian Easter names when locale is "no"', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'no');

      // Assert
      const goodFriday = holidays.find((h) => h.name === 'Langfredag');
      expect(goodFriday).toBeDefined();

      const easter = holidays.find((h) => h.name === 'Første påskedag');
      expect(easter).toBeDefined();

      const easterMonday = holidays.find((h) => h.name === 'Andre påskedag');
      expect(easterMonday).toBeDefined();
    });
  });

  describe('properties', () => {
    it('should mark all holidays as enabled by default', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');

      // Assert
      holidays.forEach((holiday) => {
        expect(holiday.isEnabled).toBe(true);
      });
    });

    it('should mark all holidays as not custom', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');

      // Assert
      holidays.forEach((holiday) => {
        expect(holiday.isCustom).toBe(false);
      });
    });

    it('should have unique IDs for all holidays', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');
      const ids = holidays.map((h) => h.id);

      // Assert
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(holidays.length);
    });

    it('should return exactly 12 holidays', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');

      // Assert
      // 5 fixed + 7 Easter-based = 12 total
      expect(holidays).toHaveLength(12);
    });
  });

  describe('sorting', () => {
    it('should sort holidays by date', () => {
      // Arrange & Act
      const holidays = getNorwayHolidays(2024, 'en');

      // Assert
      for (let i = 1; i < holidays.length; i++) {
        const prev = holidays[i - 1].date.getTime();
        const curr = holidays[i].date.getTime();
        expect(curr).toBeGreaterThanOrEqual(prev);
      }
    });
  });
});

describe('getHolidayName', () => {
  it('should return holiday name for valid ID in English', () => {
    // Arrange
    const holidayId = '2024-0-1';

    // Act
    const name = getHolidayName(holidayId, 'en');

    // Assert
    expect(name).toBe("New Year's Day");
  });

  it('should return holiday name for valid ID in Norwegian', () => {
    // Arrange
    const holidayId = '2024-0-1';

    // Act
    const name = getHolidayName(holidayId, 'no');

    // Assert
    expect(name).toBe('Nyttårsdag');
  });

  it('should return undefined for invalid ID format', () => {
    // Arrange
    const holidayId = 'invalid-id';

    // Act
    const name = getHolidayName(holidayId, 'en');

    // Assert
    expect(name).toBeUndefined();
  });

  it('should return undefined for non-existent holiday', () => {
    // Arrange
    const holidayId = '2024-99-99';

    // Act
    const name = getHolidayName(holidayId, 'en');

    // Assert
    expect(name).toBeUndefined();
  });

  it('should work with Easter-based holiday IDs', () => {
    // Arrange
    const holidayId = '2024-easter-0';

    // Act
    const name = getHolidayName(holidayId, 'en');

    // Assert
    expect(name).toBe('Easter Sunday');
  });
});
