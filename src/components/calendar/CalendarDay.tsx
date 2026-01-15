/**
 * CalendarDay component
 * Renders a single day cell with visual states
 */

import React, { useRef } from 'react';
import clsx from 'clsx';
import { useStore } from '../../lib/state/store';
import type { CalendarDay as CalendarDayType } from '../../types';

interface CalendarDayProps {
  day: CalendarDayType;
}

const CalendarDayComponent: React.FC<CalendarDayProps> = ({ day }) => {
  const openSelectionMenu = useStore((state) => state.openSelectionMenu);
  const selectionMenu = useStore((state) => state.selectionMenu);
  const dragState = useStore((state) => state.dragState);
  const startDrag = useStore((state) => state.startDrag);
  const updateDrag = useStore((state) => state.updateDrag);

  // Track if we started a drag on this element
  const dragStartedHere = useRef(false);

  // Check if this is a padding day (placeholder)
  const isPadding = day.date.getFullYear() === 1970;

  // All non-padding days are clickable to show popup
  const isClickable = !isPadding;

  // Check if this day is in drag selection (only show if drag has moved)
  const isInDragSelection = React.useMemo(() => {
    if (!dragState || !dragState.hasMoved || isPadding) return false;

    const { startDate, currentEndDate } = dragState;
    if (!currentEndDate) return false;

    const [start, end] = startDate <= currentEndDate
      ? [startDate, currentEndDate]
      : [currentEndDate, startDate];

    return day.date >= start && day.date <= end;
  }, [dragState, day.date, isPadding]);

  // Check if this day is selected in the open menu
  const isMenuSelected = React.useMemo(() => {
    if (!selectionMenu?.isOpen || isPadding) return false;

    if (selectionMenu.type === 'single' && selectionMenu.day) {
      return day.date.getTime() === selectionMenu.day.date.getTime();
    }

    if (selectionMenu.type === 'range' && selectionMenu.startDate && selectionMenu.endDate) {
      return day.date >= selectionMenu.startDate && day.date <= selectionMenu.endDate;
    }

    return false;
  }, [selectionMenu, day.date, isPadding]);

  const handleMouseDown = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!isClickable) return;

    // Prevent text selection during drag
    event.preventDefault();

    // Start drag with position tracking
    dragStartedHere.current = true;
    startDrag(day.date, event.clientX, event.clientY);
  };

  const handleMouseEnter = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!isClickable || !dragState) return;

    // Update drag selection with position
    updateDrag(day.date, event.clientX, event.clientY);
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    // Only open single-day menu if:
    // 1. Day is clickable
    // 2. No drag state OR drag didn't move (was just a click)
    if (!isClickable) return;

    // If there's an active drag that has moved, don't open single menu
    // The drag end handler will open the range menu
    if (dragState?.hasMoved) return;

    // Open single-day selection menu
    openSelectionMenu('single', { day }, event.clientX, event.clientY);
  };

  // Render empty cell for padding days
  if (isPadding) {
    return <div className="aspect-square" />;
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseEnter={handleMouseEnter}
      disabled={!isClickable}
      title={day.holidayName}
      className={clsx(
        'aspect-square p-1 text-sm relative transition-all',
        'flex items-center justify-center rounded',

        // Base styles
        !day.isInOptimizationPeriod && 'opacity-40',

        // Weekend
        day.isWeekend && 'bg-blue-100 text-blue-600',

        // Holiday
        day.isHoliday && 'bg-cyan-100 text-cyan-700 font-semibold',

        // Already set
        day.isAlreadySet && 'bg-green-100 text-green-800 font-bold',

        // Optimized
        day.isOptimized && !day.isAlreadySet && 'bg-coral text-white font-bold ring-2 ring-coral-dark',

        // Drag selection overlay
        isInDragSelection && 'ring-4 ring-purple-500 ring-inset bg-purple-100',

        // Menu selected state (keeps hover look while menu is open)
        isMenuSelected && !isInDragSelection && 'ring-2 ring-blue-400',

        // Clickable states
        isClickable && 'cursor-pointer hover:ring-2 hover:ring-blue-400',
        !isClickable && 'cursor-default',
      )}
    >
      {day.date.getDate()}
    </button>
  );
};

export const CalendarDay = React.memo(CalendarDayComponent);
