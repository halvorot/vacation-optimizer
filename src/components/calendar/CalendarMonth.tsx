/**
 * CalendarMonth component
 * Renders a single month with 7x6 grid
 */

import React from 'react';
import type { CalendarMonth as CalendarMonthType } from '../../types';
import { CalendarDay } from './CalendarDay';

interface CalendarMonthProps {
  month: CalendarMonthType;
}

export const CalendarMonth: React.FC<CalendarMonthProps> = ({ month }) => {
  const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4">
      {/* Month name */}
      <h3 className="text-base sm:text-lg font-semibold mb-2 sm:mb-3 text-gray-800">
        {month.monthName}
      </h3>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {weekDays.map((day, i) => (
          <div
            key={i}
            className="text-center text-xs font-medium text-gray-500"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {month.days.map((day, i) => (
          <CalendarDay key={i} day={day} />
        ))}
      </div>
    </div>
  );
};
